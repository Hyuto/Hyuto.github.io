import { describe, expect, it } from "vitest";
import { getPost } from "./content";
import { buildBlogPostingJsonLd, serializeJsonLd } from "./json-ld";

describe("BlogPosting JSON-LD", () => {
  it("builds valid Schema.org BlogPosting metadata for a post", () => {
    const post = getPost("bdc-satria-data-2021");
    if (!post) throw new Error("Missing bdc-satria-data-2021");

    const ld = buildBlogPostingJsonLd(post);
    expect(ld["@context"]).toBe("https://schema.org");
    expect(ld["@type"]).toBe("BlogPosting");
    expect(ld.headline).toBe(post.title);
    expect(ld.inLanguage).toBe("id");
    expect(ld.url).toBe("https://hyuto.github.io/blog/bdc-satria-data-2021/");
  });

  it("escapes < characters to prevent closing script tag injection", () => {
    const post = getPost("bdc-satria-data-2021");
    if (!post) throw new Error("Missing post");

    const serialized = serializeJsonLd(
      buildBlogPostingJsonLd({ ...post, title: "A </script><script>alert(1)</script>" }),
    );
    expect(serialized).not.toContain("</script>");
    expect(serialized).toContain("\\u003c/script>");
  });
});
