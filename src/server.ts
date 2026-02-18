import http from "node:http";
import KuroshiroPkg from "kuroshiro";
import KuromojiAnalyzerPkg from "kuroshiro-analyzer-kuromoji";

const Kuroshiro = (KuroshiroPkg as any).default ?? KuroshiroPkg;
const KuromojiAnalyzer = (KuromojiAnalyzerPkg as any).default ?? KuromojiAnalyzerPkg;

const kuroshiro = new Kuroshiro();

const settings = {
  to: "hiragana" as const,
  mode: "okurigana" as const,
  delimiter_start: "（",
  delimiter_end: "）",
};

const header = {
  "Content-Type": "text/plain; charset=utf-8",
};

async function furigana(str: string): Promise<string> {
  return kuroshiro.convert(str, settings);
}

function handler(req: http.IncomingMessage, res: http.ServerResponse) {
  if (req.method !== "POST") {
    res.writeHead(405, header);
    res.end("Only POST method is supported");
    return;
  }

  const body: Buffer[] = [];

  req.on("data", chunk => body.push(chunk));

  req.on("end", async () => {
    try {
      const input = Buffer.concat(body).toString("utf-8");
      const result = await furigana(input);

      res.writeHead(200, header);
      res.end(result);
    } catch (err: any) {
      res.writeHead(500, header);
      res.end(err?.message ?? "Internal Server Error");
    }
  });
}

await kuroshiro.init(new KuromojiAnalyzer());

http.createServer(handler).listen(8000, () => {
  console.log("Server running on port 8000");
});
