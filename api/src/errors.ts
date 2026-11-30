import { HttpException, HttpStatus } from '@nestjs/common';

/** What an answer says when the details are in `fields`, next to each field of the form. */
export const FIELDS_MESSAGE = 'Check the highlighted fields';

/** An answer the API gives on purpose: the status, the message the site shows, and the fields at fault. */
export class ApiError extends HttpException {
  constructor(
    status: HttpStatus,
    message: string,
    readonly fields?: Record<string, string>,
  ) {
    super(message, status);
  }
}

/** 422: the request has values the API does not accept, each explained in `fields`. */
export function invalidFields(fields: Record<string, string>): ApiError {
  return new ApiError(HttpStatus.UNPROCESSABLE_ENTITY, FIELDS_MESSAGE, fields);
}
