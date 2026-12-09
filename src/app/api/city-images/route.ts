import { NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({ city: z.string().trim().min(2).max(80) });
const BAD = /(map|carte|flag|drapeau|logo|coat|blason|locator|diagram)/i;

type WikiPage = {
  title: string;
  imageinfo?: {
    url: string;
    thumburl?: string;
    descriptionurl: string;
    mime: string;
    width: number;
    height: number;
    extmetadata?: { Artist?: { value?: string }; LicenseShortName?: { value?: string } };
  }[];
};


export async function GET(req: Request) {
  const parsed = schema.safeParse({
    city: new URL(req.url).searchParams.get("city"),
  });
  if (!parsed.success) {
    return NextResponse.json({ error: "Ville invalide" }, { status: 400 });
  }

  const url = new URL("https://commons.wikimedia.org/w/api.php");
  url.search = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrnamespace: "6",
    gsrsearch: `${parsed.data.city} filetype:bitmap`,
    gsrlimit: "20",
    prop: "imageinfo",
    iiprop: "url|size|mime|extmetadata",
    iiurlwidth: "1200",
    format: "json",
  }).toString();

  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "WanderWise/0.1 (projet etudiant)" },
      next: { revalidate: 86400 },
    });
    const data = await res.json();
    const pages = Object.values(data?.query?.pages ?? {}) as WikiPage[];

    const images = pages
      .flatMap((page) => {
        const info = page.imageinfo?.[0];
        if (
          !info ||
          info.mime !== "image/jpeg" ||
          info.width < 1000 ||
          info.width <= info.height ||
          BAD.test(page.title)
        ) {
          return [];
        }
        return [{
          url: info.thumburl ?? info.url,
          credit: (info.extmetadata?.Artist?.value ?? "").replace(/<[^>]*>/g, ""),
          license: info.extmetadata?.LicenseShortName?.value ?? "",
          page: info.descriptionurl,
          title: page.title,
        }];
      })
      .slice(0, 6);

    return NextResponse.json({ images });
  } catch {
    return NextResponse.json({ images: [] });
  }
}