import fs from "fs";
import os from "os";
import path from "path";
import sharp from "sharp";
import { stripImageMetadata } from "../../backend/src/middlewares/stripImageMetadata";

const run = (file: any) =>
  new Promise<any>((resolve) => stripImageMetadata({ file } as any, {} as any, (err?: any) => resolve(err)));

describe("stripImageMetadata (RS15/RS34)", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "exif-"));

  it("remove EXIF e mantém a imagem", async () => {
    const p = path.join(dir, "a.jpg");
    const withExif = await sharp({ create: { width: 20, height: 10, channels: 3, background: "red" } })
      .withExif({ IFD0: { Make: "CelularSecreto" } })
      .jpeg()
      .toBuffer();
    fs.writeFileSync(p, withExif);
    expect((await sharp(p).metadata()).exif).toBeDefined();

    expect(await run({ path: p, size: withExif.length })).toBeUndefined();

    const meta = await sharp(p).metadata();
    expect(meta.exif).toBeUndefined();
    expect(fs.readFileSync(p).includes("CelularSecreto")).toBe(false);
    expect(meta.width).toBe(20);
  });

  it("recusa e apaga arquivo que não é imagem", async () => {
    const p = path.join(dir, "b.jpg");
    fs.writeFileSync(p, "<html>não sou imagem</html>");
    const err = await run({ path: p });
    expect(err.statusCode).toBe(400);
    expect(fs.existsSync(p)).toBe(false);
  });

  it("segue em frente quando não há arquivo", async () => {
    expect(await run(undefined)).toBeUndefined();
  });
});
