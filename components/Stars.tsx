import Image from "next/image";

type StarsProps = {
    rating: number;
};

export function Stars({ rating }: StarsProps) {

    const starCount = 5;

    const getStarImageSource = (starIndex: number) => {
        const starFill = Math.max(0, Math.min(1, rating - starIndex));
        const roundedPercent = Math.round(starFill * 100 / 10) * 10;
        const percent = Math.max(0, Math.min(100, roundedPercent));

        if (percent === 0) return "/cap-0.png";
        if (percent === 100) return "/cap-100.png";

        return `/cap-${percent}.png`;
    };

    return (
        <div className="flex items-center gap-1" aria-label={`Rated ${rating} out of 5 stars`}>
            {rating ? Array.from({ length: starCount }, (_, index) => (
                <Image
                    key={index}
                    src={getStarImageSource(index)}
                    alt=""
                    className="h-5 w-5 object-contain"
                    width={5 * 4}
                    height={5 * 4}
                />
            )) : null}

            <p className="text-slate-600 ml-2">{rating ? `(${rating} / 5)` : '-'}</p>
        </div>

    )
}