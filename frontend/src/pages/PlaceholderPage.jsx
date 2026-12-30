import { Link } from 'react-router-dom';

export default function PlaceholderPage({ title, description, ctaTo, ctaLabel }) {
  return (
    <div className="max-w-2xl">
      <div className="border-b-2 border-[#182A4E] pb-3">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-[#182A4E] sm:text-3xl">
          {title}
        </h1>
      </div>

      <div className="mt-5 border border-[#C9D8E4] bg-[#FFFFFF] p-6">
        <p className="text-sm leading-relaxed text-[#4A5E7E]">{description}</p>
        {ctaTo && ctaLabel && (
          <Link
            to={ctaTo}
            className="mt-5 inline-block border border-[#182A4E] bg-[#182A4E] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#FFFFFF] hover:bg-[#1F7A55] hover:border-[#1F7A55]"
          >
            {ctaLabel}
          </Link>
        )}
      </div>
    </div>
  );
}
