/** The smallest mp4 a browser will play: one H.264 (or, with `av1` holding its four settings bytes, AV1) track, with the index at the front so it starts at once. */
export function mp4(w: number, h: number, fps: number, av1?: number[]) {
  const frames: { data: Uint8Array; key: boolean }[] = []
  let avcC = new Uint8Array()
  const u32 = (...n: number[]) => n.flatMap((v) => [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255]), u16 = (...n: number[]) => n.flatMap((v) => [(v >> 8) & 255, v & 255]), str = (s: string) => Array.from(s, (c) => c.charCodeAt(0))
  const box = (name: string, ...body: ArrayLike<number>[]) => { const size = body.reduce((a, b) => a + b.length, 8), o = new Uint8Array(size); o.set([...u32(size), ...str(name)]); let at = 8; for (const b of body) { o.set(b, at); at += b.length } return o }
  const zero = (n: number) => new Array<number>(n).fill(0), unity = u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000)
  return {
    add(c: EncodedVideoChunk, m?: EncodedVideoChunkMetadata) {
      const data = new Uint8Array(c.byteLength); c.copyTo(data); frames.push({ data: av1 && data[0] === 0x12 && data[1] === 0 ? data.slice(2) : data, // without the empty marker AV1 puts first
        key: c.type === "key" })
      const d = m?.decoderConfig?.description; if (d && !avcC.length) avcC = ArrayBuffer.isView(d) ? new Uint8Array(d.buffer, d.byteOffset, d.byteLength).slice() : new Uint8Array(d as ArrayBuffer).slice()
    },
    end(): Uint8Array<ArrayBuffer> {
      const n = frames.length, ftyp = box("ftyp", str("isom"), u32(512), str("isomiso2avc1mp41"))
      const moov = (start: number) => {
        const entry = box(av1 ? "av01" : "avc1", zero(6), u16(1), zero(16), u16(w, h), u32(0x480000, 0x480000, 0), u16(1), zero(32), u16(24, 0xffff), av1 ? box("av1C", av1) : box("avcC", avcC), box("colr", str("nclx"), u16(1, 13, 1), [0]))
        const stbl = box("stbl", box("stsd", u32(0, 1), entry), box("stts", u32(0, 1, n, 1)), box("stss", u32(0, frames.filter((f) => f.key).length, ...frames.flatMap((f, i) => (f.key ? [i + 1] : [])))), box("stsc", u32(0, 1, 1, n, 1)), box("stsz", u32(0, 0, n, ...frames.map((f) => f.data.length))), box("stco", u32(0, 1, start)))
        const minf = box("minf", box("vmhd", u32(1), zero(8)), box("dinf", box("dref", u32(0, 1), box("url ", u32(1)))), stbl)
        const mdia = box("mdia", box("mdhd", u32(0, 0, 0, fps, n), u16(0x55c4, 0)), box("hdlr", u32(0, 0), str("vide"), zero(12), str("video"), [0]), minf)
        return box("moov", box("mvhd", u32(0, 0, 0, fps, n, 0x10000), u16(0x100, 0), zero(8), unity, zero(24), u32(2)), box("trak", box("tkhd", u32(3, 0, 0, 1, 0, n), zero(8), u16(0, 0, 0, 0), unity, u32(w * 65536, h * 65536)), mdia))
      }
      const start = ftyp.length + moov(0).length + 8, size = frames.reduce((a, f) => a + f.data.length, 0), out = new Uint8Array(start + size)
      out.set(ftyp); out.set(moov(start), ftyp.length); out.set([...u32(size + 8), ...str("mdat")], start - 8)
      let at = start; for (const f of frames) { out.set(f.data, at); at += f.data.length } return out
    },
  }
}
