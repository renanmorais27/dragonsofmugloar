export class AppError extends Error {
  public readonly code: string

  constructor(opts: { code: string; message: string }) {
    super(opts.message)
    this.code = opts.code
  }
}
