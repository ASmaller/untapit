'use client'

import { useCallback, useEffect, useRef, useState } from "react";
import { scrapeReviews } from "@/services/scraperService";
import { BeerCard } from "@/components/BeerCard";
import { ReviewCard } from "@/components/ReviewCard";
import { GroupedBeer, Review } from "@/lib/types";
import { Beer } from "@prisma/client";
import { getBeersByGroup } from "@/services/beerService";
import { getCategories } from "@/services/categoryService";

type FrontPageProps = {
  group: string;
  reviewDateThreshold: string | null;
};

export default function FrontPage(props: FrontPageProps) {
  const { group, reviewDateThreshold } = props;
  const [beers, setBeers] = useState<Beer[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [groupedBeers, setGroupedBeers] = useState<GroupedBeer[]>([]);
  const beerListRef = useRef<HTMLDivElement | null>(null);
  const reviewListRef = useRef<HTMLDivElement | null>(null);
  const beerScrollDirectionRef = useRef<1 | -1>(1);
  const reviewScrollDirectionRef = useRef<1 | -1>(1);
  const beerPauseRef = useRef(false);
  const reviewPauseRef = useRef(false);

  const categorizeBeers = useCallback((beers: Beer[]) => {
    getCategories(group).then((categories) => {
      const categoriesByDisplayOrder = [...categories].sort((a, b) => a.displayPriority - b.displayPriority);
      const categoriesByFilterOrder = [...categories].sort((a, b) => b.filterPriority - a.filterPriority);
      const uncategorizedBeers: Beer[] = [];
      const nonAlcoholicBeers: Beer[] = [];

      const groupedBeers = categoriesByDisplayOrder.map((category) => ({
        category: category.name,
        beers: [] as Beer[],
      }));

      for (const beer of beers) {
        if (beer.abv < 0.5) {
          nonAlcoholicBeers.push(beer);
        } else {
          const matchingCategory = categoriesByFilterOrder.find((category) =>
            category.keywords.some((keyword) =>
              beer.type.toLowerCase().includes(keyword.toLowerCase())
            )
          );

          if (!matchingCategory) {
            uncategorizedBeers.push(beer);
            continue;
          }

          const matchingCategoryGroup = groupedBeers.find((categoryGroup) => categoryGroup.category === matchingCategory.name);
          matchingCategoryGroup?.beers.push(beer);
        }
      }

      if (uncategorizedBeers.length > 0) {
        groupedBeers.push({ category: "Other", beers: uncategorizedBeers });
      }
      if (nonAlcoholicBeers.length > 0) {
        groupedBeers.push({ category: "Non-Alcoholic", beers: nonAlcoholicBeers })
      }

      setGroupedBeers(groupedBeers.filter((categoryGroup) => categoryGroup.beers.length > 0));
    })
  }, [group]);

  useEffect(() => {
    // Fetch the beers for a group
    function loadGroupBeers() {
      if (group) {
        getBeersByGroup(group).then((groupBeers) => {
          setBeers(groupBeers);
          categorizeBeers(groupBeers);
        })
      }
    }

    // Scrape the reviews from untappd at an interval
    function loadReviews() {
      scrapeReviews().then((recentReviews) => {
        setReviews(recentReviews);
      })
    }

    loadGroupBeers();
    const reviewRefreshInterval = setInterval(loadReviews, 10000);

    return () => clearInterval(reviewRefreshInterval);
  }, [group, categorizeBeers]);

  useEffect(() => {
    const beerList = beerListRef.current;
    if (!beerList || groupedBeers.length === 0) {
      return;
    }

    const autoScroll = window.setInterval(() => {
      const maxScroll = beerList.scrollHeight - beerList.clientHeight;
      if (maxScroll <= 0) {
        return;
      }

      if (beerPauseRef.current) {
        return;
      }

      const nextScrollTop = beerList.scrollTop + beerScrollDirectionRef.current * 1.4;

      if (nextScrollTop <= 0) {
        beerPauseRef.current = true;
        beerScrollDirectionRef.current = 1;
        beerList.scrollTop = 0;
        window.setTimeout(() => {
          beerPauseRef.current = false;
        }, 3000);
        return;
      }

      if (nextScrollTop >= maxScroll) {
        beerPauseRef.current = true;
        beerScrollDirectionRef.current = -1;
        beerList.scrollTop = maxScroll;
        window.setTimeout(() => {
          beerPauseRef.current = false;
        }, 3000);
        return;
      }

      beerList.scrollTop = nextScrollTop;
    }, 40);

    return () => window.clearInterval(autoScroll);
  }, [groupedBeers]);

  const visibleReviews = reviews.filter((review) => {
    if (reviewDateThreshold === null) {
      return true;
    }
    const parsedDate = Date.parse(review.date);
    return Number.isFinite(parsedDate)
      ? parsedDate >= Date.parse(`${reviewDateThreshold}T00:00:00.000Z`)
      : true;
  });

  useEffect(() => {
    const reviewList = reviewListRef.current;
    if (!reviewList || visibleReviews.length === 0) {
      return;
    }

    const autoScroll = window.setInterval(() => {
      const maxScroll = reviewList.scrollWidth - reviewList.clientWidth;
      if (maxScroll <= 0) {
        return;
      }

      if (reviewPauseRef.current) {
        return;
      }

      const nextScrollLeft = reviewList.scrollLeft + reviewScrollDirectionRef.current * 1.4;

      if (nextScrollLeft <= 0) {
        reviewPauseRef.current = true;
        reviewScrollDirectionRef.current = 1;
        reviewList.scrollLeft = 0;
        window.setTimeout(() => {
          reviewPauseRef.current = false;
        }, 3000);
        return;
      }

      if (nextScrollLeft >= maxScroll) {
        reviewPauseRef.current = true;
        reviewScrollDirectionRef.current = -1;
        reviewList.scrollLeft = maxScroll;
        window.setTimeout(() => {
          reviewPauseRef.current = false;
        }, 3000);
        return;
      }

      reviewList.scrollLeft = nextScrollLeft;
    }, 40);

    return () => window.clearInterval(autoScroll);
  }, [visibleReviews.length]);

  return (
    <div className="h-screen bg-slate-100 p-4">
      <div className="mx-auto flex h-full max-w-6xl flex-col gap-4">
        <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white/60 p-4 shadow-sm backdrop-blur-sm">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-slate-900">Beverages</h1>
            </div>
            <span className="rounded-full bg-white px-3 py-1 text-sm font-medium text-slate-700 shadow-sm">
              {beers.length} beverage{beers.length === 1 ? '' : 's'}
            </span>
          </div>

          <div
            ref={beerListRef}
            className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto pr-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden md:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-3"
          >
            {groupedBeers.length === 0 && (
              <div className="flex min-h-45 w-full col-span-full items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-center text-base font-medium text-slate-600">
                No beverages found for the group {props.group}. Please check back later.
              </div>
            )}
            {groupedBeers.map((group) => (
              <div key={group.category} className="col-span-full">
                <div className="my-3 flex items-center gap-4 pb-4">
                  <div className="h-px flex-1 bg-slate-300" />
                  <div className="text-sm font-bold uppercase tracking-[0.2em] text-slate-500">
                    {group.category}
                  </div>
                  <div className="h-px flex-1 bg-slate-300" />
                </div>

                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-3">
                  {group.beers.map((element: Beer, index) => (
                    <BeerCard
                      key={`${group.category}-${index}`}
                      name={element.name}
                      url={element.url}
                      imageUrl={element.image ?? ''}
                      brewery={element.brewery}
                      type={element.type}
                      abv={element.abv.toString()}
                      rating={element.rating}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-auto space-y-3 rounded-3xl border border-slate-200 bg-white/60 p-4 shadow-sm backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Recent reviews</h2>
            </div>
            <span className="rounded-full bg-white px-3 py-1 text-sm font-medium text-slate-700 shadow-sm">
              {visibleReviews.length} review{visibleReviews.length === 1 ? '' : 's'}
            </span>
          </div>

          <div
            ref={reviewListRef}
            className="flex min-h-30 gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          >
            {visibleReviews.length > 0 ? (
              visibleReviews.map((review: Review, index) => (
                <div key={index} className="flex-1">
                  <ReviewCard
                    avatarName={review.avatarName}
                    avatarUrl={review.avatarUrl}
                    beerName={review.beerName}
                    beerBrewery={review.beerBrewery}
                    beerUrl={review.beerUrl}
                    rating={review.rating}
                    venue={review.venue}
                    date={review.date}
                    photo={review.photo}
                  />
                </div>
              ))
            ) : (
              <div className="flex min-h-45 w-full items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-center text-base font-medium text-slate-600">
                Review our beers at untappd.com!
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
