import { Link } from "react-router-dom";

export function templateThumbUrl(slug: string, previewImage?: string): string {
  return previewImage ?? `/template-thumbs/${slug}.png`;
}

type InnerProps = {
  slug: string;
  name: string;
  previewImage?: string;
  categoryLabel?: string;
  description?: string;
  featured?: boolean;
  statusLabel?: string;
  statusTone?: "ready" | "pending";
  showCta?: boolean;
};

function TemplateCardInner({
  slug,
  name,
  previewImage,
  categoryLabel,
  description,
  featured,
  statusLabel,
  statusTone = "ready",
  showCta,
}: InnerProps) {
  return (
    <>
      <div className="tpl-card-media">
        {featured ? <span className="tpl-card-ribbon">推荐</span> : null}
        {statusLabel ? (
          <span className={`tpl-card-status tpl-card-status--${statusTone}`}>
            {statusLabel}
          </span>
        ) : null}
        <div className="tpl-card-paper">
          <img
            className="tpl-card-img"
            src={templateThumbUrl(slug, previewImage)}
            alt=""
            width={200}
            height={260}
            loading="lazy"
          />
        </div>
      </div>
      <div className="tpl-card-body">
        {categoryLabel ? (
          <span className="tpl-card-cat">{categoryLabel}</span>
        ) : null}
        <h3 className="tpl-card-title">{name}</h3>
        {description ? <p className="tpl-card-desc">{description}</p> : null}
        {showCta ? (
          <span className="tpl-card-cta">
            <span className="tpl-card-cta-text">开始编辑</span>
            <span className="tpl-card-cta-arrow" aria-hidden>
              →
            </span>
          </span>
        ) : null}
      </div>
    </>
  );
}

type LinkCardProps = {
  to: string;
  variant?: "featured" | "catalog";
} & InnerProps;

export function TemplatePreviewCard({
  to,
  variant = "featured",
  statusLabel,
  statusTone = "ready",
  showCta = true,
  ...inner
}: LinkCardProps) {
  const imageStatus =
    variant === "catalog" ? statusLabel ?? "可生成" : undefined;

  return (
    <Link
      to={to}
      className={`tpl-card tpl-card--clickable tpl-card--${variant}`}
    >
      <TemplateCardInner
        {...inner}
        statusLabel={imageStatus}
        statusTone={statusTone}
        showCta={showCta}
      />
    </Link>
  );
}

export function TemplatePreviewCardPending({
  slug,
  name,
  previewImage,
}: {
  slug: string;
  name: string;
  previewImage?: string;
}) {
  return (
    <div className="tpl-card tpl-card--catalog tpl-card--disabled">
      <TemplateCardInner
        slug={slug}
        name={name}
        previewImage={previewImage}
        statusLabel="待实现"
        statusTone="pending"
      />
    </div>
  );
}