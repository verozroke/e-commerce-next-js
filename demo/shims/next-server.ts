export class NextResponse {
  status: number
  constructor(public data: any = null, init: { status?: number } = {}) { this.status = init.status ?? 200 }
  static json(data: any, init?: { status?: number }) { return new NextResponse(data === undefined ? null : JSON.parse(JSON.stringify(data)), init) }
}
