import { once } from "node:events";
import { createServer, get, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";

const openingBodyPattern = /<body\b[^>]*>/i;

export async function servePageWithDelayedBody(baseURL: string, pathname: string, html: string) {
  const openingBody = openingBodyPattern.exec(html);
  if (!openingBody) throw new Error("Expected an opening body tag in the production HTML");

  const split = openingBody.index + openingBody[0].length;
  const preview = new URL(baseURL);
  let pageResponse: ServerResponse | undefined;

  const server = createServer((request, response) => {
    if (request.url === pathname) {
      pageResponse = response;
      response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      response.write(html.slice(0, split));
      return;
    }

    const upstream = get(
      { hostname: preview.hostname, port: preview.port, path: request.url ?? "/" },
      (incoming) => {
        response.writeHead(incoming.statusCode ?? 502, incoming.headers);
        incoming.pipe(response);
      },
    );
    upstream.on("error", (error) => response.destroy(error));
  });

  server.listen(0, "127.0.0.1");
  await once(server, "listening");

  const { port } = server.address() as AddressInfo;

  function releaseBody() {
    if (!pageResponse) throw new Error("The browser has not requested the page");

    pageResponse.end(html.slice(split));
  }

  async function close() {
    const closed = once(server, "close");
    server.close();
    server.closeAllConnections();
    await closed;
  }

  return { url: `http://127.0.0.1:${port}${pathname}`, releaseBody, close };
}
