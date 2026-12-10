// 视频分段播放适配层：Cloudflare Pages 的静态资源对整个文件请求返回 200，
// 部分内核（iOS / 微信 / 小米）因此不会按段拉流，只能整段下载，于是"点开等很久"。
// 这里把 /v/assets/video/xxx.mp4 变成标准的 206 分段响应。

export async function onRequest(context) {
  const { request, env, params } = context;
  const url = new URL(request.url);

  const path = "/" + (Array.isArray(params.path) ? params.path.join("/") : (params.path || ""));
  if (!path.startsWith("/assets/video/")) {
    return new Response("Not Found", { status: 404 });
  }

  const range = request.headers.get("Range") || request.headers.get("range");
  const fwd = new Headers();
  if (range) fwd.set("Range", range);
  fwd.set("Accept-Encoding", "identity");

  const upstream = await env.ASSETS.fetch(
    new Request(new URL(path, url.origin).toString(), { method: "GET", headers: fwd })
  );
  if (!upstream.ok) return new Response("Not Found", { status: 404 });

  const common = {
    "Content-Type": upstream.headers.get("Content-Type") || "video/mp4",
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=31536000, immutable",
    "Access-Control-Allow-Origin": "*",
  };

  // 情况一：上游本身就按段返回，直接透传
  if (upstream.status === 206 && upstream.headers.get("Content-Range")) {
    const h = new Headers(upstream.headers);
    for (const k in common) h.set(k, common[k]);
    return new Response(upstream.body, { status: 206, headers: h });
  }

  // 情况二：上游返回整包，自己切
  const buf = await upstream.arrayBuffer();
  const total = buf.byteLength;

  if (!range) {
    return new Response(request.method === "HEAD" ? null : buf, {
      status: 200,
      headers: { ...common, "Content-Length": String(total) },
    });
  }

  const m = /bytes=(\d*)-(\d*)/i.exec(range);
  if (!m) {
    return new Response(buf, {
      status: 200,
      headers: { ...common, "Content-Length": String(total) },
    });
  }

  let start = m[1] === "" ? total - parseInt(m[2], 10) : parseInt(m[1], 10);
  let end = m[2] === "" ? total - 1 : parseInt(m[2], 10);
  if (!isFinite(start) || start < 0) start = 0;
  if (!isFinite(end) || end >= total) end = total - 1;
  if (start > end) {
    return new Response(null, {
      status: 416,
      headers: { "Content-Range": `bytes */${total}`, "Accept-Ranges": "bytes" },
    });
  }

  return new Response(request.method === "HEAD" ? null : buf.slice(start, end + 1), {
    status: 206,
    headers: {
      ...common,
      "Content-Range": `bytes ${start}-${end}/${total}`,
      "Content-Length": String(end - start + 1),
    },
  });
}
