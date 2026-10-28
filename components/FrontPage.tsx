'use client'

import { useCallback, useEffect, useRef, useState } from "react";
import { scrapeReview } from "@/services/scraperService";
import { BeerCard } from "@/components/beerCard";
import { ReviewCard } from "@/components/reviewCard";
import { GroupedBeer, ReviewItem } from "@/lib/types";
import { Beer } from "@prisma/client";
import { getBeersByGroup } from "@/services/beerService";
import { getCategories } from "@/services/categoryService";

const reviewDateThreshold = new Date(Date.now() - 1 * 24 * 60 * 60 * 1000);
export default function FrontPage(props: {
  group: string;
}) {
  const { group } = props;
  const [beers, setBeers] = useState<Beer[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [groupedBeers, setGroupedBeers] = useState<GroupedBeer[]>([]);
  const beerListRef = useRef<HTMLDivElement | null>(null);
  const reviewListRef = useRef<HTMLDivElement | null>(null);
  const beerScrollDirectionRef = useRef<1 | -1>(1);
  const reviewScrollDirectionRef = useRef<1 | -1>(1);
  const beerPauseRef = useRef(false);
  const reviewPauseRef = useRef(false);

  const categoriseBeers = useCallback((beers: Beer[]) => {
    getCategories(group).then((categories) => {
      const categoryDisplayOrder = [...categories].sort((a, b) => a.displayPriority - b.displayPriority);
      const categoryFilterOrder = [...categories].sort((a, b) => b.filterPriority - a.filterPriority);
      const otherBeers: Beer[] = [];
      const naBeers: Beer[] = [];

      const grouped = categoryDisplayOrder.map((category) => ({
        category: category.name,
        beers: [] as Beer[],
      }));

      for (const beer of beers) {
        if (beer.abv < 0.5) {
          naBeers.push(beer);
        } else {
          const matchingCategory = categoryFilterOrder.find((category) =>
            category.keywords.some((keyword) =>
              beer.type.toLowerCase().includes(keyword.toLowerCase())
            )
          );

          if (!matchingCategory) {
            otherBeers.push(beer);
            continue;
          }

          const matchingGroup = grouped.find((categoryGroup) => categoryGroup.category === matchingCategory.name);
          matchingGroup?.beers.push(beer);
        }
      }

      if (otherBeers.length > 0) {
        grouped.push({ category: "Other", beers: otherBeers });
      }
      if (naBeers.length > 0) {
        grouped.push({ category: "Non-Alcoholic", beers: naBeers })
      }

      setGroupedBeers(grouped.filter((group) => group.beers.length > 0));
    })
  }, [group]);

  useEffect(() => {
    // Fetch the beers for a group
    function getBeers() {
      if (group) {
        getBeersByGroup(group).then((res) => {
          setBeers(res);
          categoriseBeers(res);
        })
      }
    }

    // Scrape the reviews from untappd at an interval
    function getReviews() {
      scrapeReview().then((res) => {
        setReviews(res);
      })
    }

    getBeers();
    const interval = setInterval(getReviews, 10000);

    return () => clearInterval(interval);
  }, [group, categoriseBeers]);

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
    const parsedDate = Date.parse(review.date);
    return Number.isFinite(parsedDate)
      ? parsedDate >= reviewDateThreshold.getTime()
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
                      image_url={element.image ?? ''}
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
              visibleReviews.map((element: ReviewItem, index) => (
                <div key={index} className="flex-1">
                  <ReviewCard
                    avatar_name={element.avatar_name}
                    avatar_url={element.avatar_url}
                    beer_name={element.beer_name}
                    beer_brewery={element.beer_brewery}
                    beer_url={element.beer_url}
                    rating={element.rating}
                    venue={element.venue}
                    date={element.date}
                    photo={element.photo}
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
