export interface ApiErrorInit {
  status: number;
  code: string;
  message: string;
  requestId?: string | undefined;
  details?: unknown;
  cause?: unknown;
}

export interface ErrorFields {
  code?: string | undefined;
  message?: string | undefined;
  requestId?: string | undefined;
  details?: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function pickString(record: Record<string, unknown>, key: string): string | undefined {
  const value = record[key];
  return typeof value === 'string' && value.length > 0 ? value : undefined;
}

function pickMessage(record: Record<string, unknown>): string | undefined {
  const value = record['message'];
  if (typeof value === 'string' && value.length > 0) return value;
  if (Array.isArray(value)) {
    const parts = value.filter((item): item is string => typeof item === 'string');
    return parts.length > 0 ? parts.join(' ') : undefined;
  }
  return undefined;
}

/**
 * Reads code, message, request id and details from an error body.
 * The exact envelope of the API is not in openapi.json, so this accepts the flat form
 * ({ code, message }) and the nested form ({ error: { code, message } }).
 */
export function readErrorFields(payload: unknown): ErrorFields {
  if (!isRecord(payload)) return {};
  const nested = payload['error'];
  const source = isRecord(nested) ? nested : payload;
  return {
    code: pickString(source, 'code') ?? pickString(payload, 'code'),
    message: pickMessage(source) ?? pickMessage(payload),
    requestId: pickString(source, 'requestId') ?? pickString(payload, 'requestId'),
    details: source['details'] ?? payload['details'],
  };
}

async function readJson(response: Response): Promise<unknown> {
  try {
    const text = await response.text();
    return text ? (JSON.parse(text) as unknown) : undefined;
  } catch {
    return undefined;
  }
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly requestId: string | undefined;
  readonly details: unknown;

  constructor(init: ApiErrorInit) {
    super(init.message, init.cause === undefined ? undefined : { cause: init.cause });
    this.name = 'ApiError';
    this.status = init.status;
    this.code = init.code;
    this.requestId = init.requestId;
    this.details = init.details;
  }

  static async fromResponse(response: Response): Promise<ApiError> {
    const fields = readErrorFields(await readJson(response));
    return new ApiError({
      status: response.status,
      code: fields.code ?? `HTTP_${response.status}`,
      message: fields.message ?? `La requête a échoué (${response.status}).`,
      requestId: response.headers.get('x-request-id') ?? fields.requestId,
      details: fields.details,
    });
  }
}
