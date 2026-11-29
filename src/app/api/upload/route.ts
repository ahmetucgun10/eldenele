import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { MAX_VIDEO_BYTES, MEDIA_TYPES, userMediaPrefix } from "@/lib/media";

export async function POST(request: Request): Promise<NextResponse> {
  const body = (await request.json()) as HandleUploadBody;

  try {
    const json = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        const user = await getCurrentUser();
        if (!user) throw new Error("Fotoğraf yüklemek için giriş yapmalısın.");
        if (!pathname.startsWith(userMediaPrefix(user.id))) {
          throw new Error("Geçersiz dosya yolu.");
        }
        return {
          allowedContentTypes: MEDIA_TYPES,
          maximumSizeInBytes: MAX_VIDEO_BYTES,
          addRandomSuffix: true,
        };
      },
    });
    return NextResponse.json(json);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Yükleme başarısız." },
      { status: 400 },
    );
  }
}
