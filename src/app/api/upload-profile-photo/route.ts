import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const apiKey = process.env.IMGBB_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { success: false, message: "Image upload is not configured." },
        { status: 500 }
      );
    }

    const formData = await request.formData();
    const image = formData.get("image");

    if (!(image instanceof File)) {
      return NextResponse.json(
        { success: false, message: "Please select an image." },
        { status: 400 }
      );
    }

    if (!image.type.startsWith("image/")) {
      return NextResponse.json(
        { success: false, message: "Only image files are allowed." },
        { status: 400 }
      );
    }

    if (image.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { success: false, message: "Image size must be 10 MB or less." },
        { status: 400 }
      );
    }

    const uploadData = new FormData();
    uploadData.append("image", image);

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        body: uploadData,
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success || !result.data?.display_url) {
      return NextResponse.json(
        {
          success: false,
          message: result.error?.message || "Image upload failed.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      imageUrl: result.data.display_url,
    });
  } catch (error) {
    console.error("Profile photo upload error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to upload the image. Please try again." },
      { status: 500 }
    );
  }
}
