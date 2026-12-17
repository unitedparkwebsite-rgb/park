import Link from "next/link";
import type { ReactNode } from "react";
import {
  parseArticleMarkdown,
  type MarkdownInlineToken,
} from "@/lib/articles/markdown";
import { ArticleImage } from "@/components/articles/ArticleImage";

function renderInlineTokens(
  tokens: MarkdownInlineToken[],
  keyPrefix: string
): ReactNode[] {
  return tokens.map((token, idx) => {
    const key = `${keyPrefix}-${idx}`;
    switch (token.type) {
      case "text":
        return <span key={key}>{token.text}</span>;
      case "bold":
        return (
          <strong key={key} className="font-semibold text-[#0F2036]">
            {renderInlineTokens(token.children, key)}
          </strong>
        );
      case "italic":
        return (
          <em key={key} className="italic">
            {renderInlineTokens(token.children, key)}
          </em>
        );
      case "link":
        if (token.external) {
          return (
            <a
              key={key}
              href={token.href}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="font-medium text-[#244976] underline decoration-[#244976]/40 underline-offset-4 hover:text-[#0F2036] hover:decoration-[#0F2036] transition-colors"
            >
              {token.label}
            </a>
          );
        }
        return (
          <Link
            key={key}
            href={token.href}
            className="font-medium text-[#244976] underline decoration-[#244976]/40 underline-offset-4 hover:text-[#0F2036] hover:decoration-[#0F2036] transition-colors"
          >
            {token.label}
          </Link>
        );
      case "image":
        return (
          <span key={key} className="my-4 block overflow-hidden border border-[#DCE1E8] bg-[#EFF2F5]">
            <ArticleImage
              src={token.src}
              alt={token.alt || ""}
              width={1200}
              height={675}
              sizes="(max-width: 768px) 100vw, 720px"
              className="h-auto w-full object-cover"
            />
          </span>
        );
      default:
        return null;
    }
  });
}

export function ArticleMarkdown({
  content,
  className = "",
}: {
  content: string;
  className?: string;
}) {
  const blocks = parseArticleMarkdown(content);

  if (blocks.length === 0) {
    return null;
  }

  return (
    <div className={`space-y-5 text-[15px] sm:text-base leading-[1.85] text-[#2C3A4B] break-words ${className}`}>
      {blocks.map((block, idx) => {
        const key = `block-${idx}`;
        switch (block.type) {
          case "heading":
            if (block.level === 2) {
              return (
                <h2
                  key={key}
                  className="pt-4 text-xl sm:text-2xl font-semibold leading-snug text-[#0F2036] border-b border-[#DCE1E8]/80 pb-2"
                >
                  {renderInlineTokens(block.children, key)}
                </h2>
              );
            }
            return (
              <h3
                key={key}
                className="pt-3 text-lg sm:text-xl font-semibold leading-snug text-[#0F2036]"
              >
                {renderInlineTokens(block.children, key)}
              </h3>
            );

          case "paragraph":
            return (
              <p key={key} className="leading-[1.85]">
                {renderInlineTokens(block.children, key)}
              </p>
            );

          case "ul":
            return (
              <ul
                key={key}
                className="list-disc ps-6 space-y-2 marker:text-[#244976]"
              >
                {block.items.map((itemTokens, itemIdx) => (
                  <li key={`${key}-li-${itemIdx}`} className="leading-[1.8]">
                    {renderInlineTokens(itemTokens, `${key}-li-${itemIdx}`)}
                  </li>
                ))}
              </ul>
            );

          case "ol":
            return (
              <ol
                key={key}
                className="list-decimal ps-6 space-y-2 marker:font-semibold marker:text-[#244976]"
              >
                {block.items.map((itemTokens, itemIdx) => (
                  <li key={`${key}-li-${itemIdx}`} className="leading-[1.8]">
                    {renderInlineTokens(itemTokens, `${key}-li-${itemIdx}`)}
                  </li>
                ))}
              </ol>
            );

          case "blockquote":
            return (
              <blockquote
                key={key}
                className="border-s-4 border-[#244976] bg-[#EFF2F5]/70 px-4 py-3.5 text-sm sm:text-[15px] leading-relaxed text-[#0F2036]"
              >
                {renderInlineTokens(block.children, key)}
              </blockquote>
            );

          case "image":
            return (
              <figure
                key={key}
                className="my-6 overflow-hidden border border-[#DCE1E8] bg-[#EFF2F5]"
              >
                <div className="relative aspect-video w-full overflow-hidden">
                  <ArticleImage
                    src={block.src}
                    alt={block.alt || ""}
                    fill
                    sizes="(max-width: 768px) 100vw, 720px"
                    className="object-cover"
                  />
                </div>
                {block.alt && (
                  <figcaption className="border-t border-[#DCE1E8] bg-white px-4 py-2.5 text-xs text-[#465466]">
                    {block.alt}
                  </figcaption>
                )}
              </figure>
            );

          default:
            return null;
        }
      })}
    </div>
  );
}
