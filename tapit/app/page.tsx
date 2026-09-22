'use client'

import { useEffect, useRef, useState } from "react";
import { scrapeReview, scrapeBeers } from "../services/scraperService";
import { Beer } from "@/components/beer";
import { Review } from "@/components/review";
import beerData from "@/data/prit.json";

type BeerItem = {
  name: string,
  image_url: string | undefined,
  brewery_name: string,
  style: string,
  abv: string,
  rating: number,
  nr_of_reviews: number
}

type ReviewItem = {
  avatar_name: string,
  avatar_url: string,
  beer_name: string,
  beer_brewery: string,
  beer_url: string,
  rating: number,
  venue: string,
  date: string,
  photo?: string
}

const beerURLs = beerData.beers;
const categories = beerData.categories;

const reviewDateThreshold = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
export default function Home() {
  const [beers, setBeers] = useState<BeerItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const beerListRef = useRef<HTMLDivElement | null>(null);
  const reviewListRef = useRef<HTMLDivElement | null>(null);
  const beerScrollDirectionRef = useRef<1 | -1>(1);
  const reviewScrollDirectionRef = useRef<1 | -1>(1);
  const beerPauseRef = useRef(false);
  const reviewPauseRef = useRef(false);

  const categoryOrder: string[] = beerData.categoryOrder;

  function getBeerCategory(style: string) {
    const normalizedStyle = style.toLowerCase();

    for (const category of categories) {
      for (const keyword of category.keywords) {
        if (normalizedStyle.includes(keyword.toLowerCase())) {
          return category.name;
        }
      }
    }

    return "Other";
  }

  const groupedBeers = categoryOrder
    .map((category) => ({
      category,
      items: beers.filter((beer) => getBeerCategory(beer.style) === category),
    }))
    .filter((group) => group.items.length > 0);

  useEffect(() => {
    async function getBeers() {
      scrapeBeers(beerURLs).then((res) => {
        setBeers(res);
      })
    }
    async function getReviews() {
      scrapeReview().then((res) => {
        setReviews(res);
      })
    }

    getBeers();
    const interval = setInterval(getReviews, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const beerList = beerListRef.current;
    if (!beerList || beers.length === 0) {
      return;
    }

    const maxScroll = beerList.scrollHeight - beerList.clientHeight;
    if (maxScroll <= 0) {
      return;
    }

    const autoScroll = window.setInterval(() => {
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
  }, [beers.length]);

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

    const maxScroll = reviewList.scrollWidth - reviewList.clientWidth;
    if (maxScroll <= 0) {
      return;
    }

    const autoScroll = window.setInterval(() => {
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
            {groupedBeers.map((category) => (
              <div key={category.category} className="col-span-full">
                <div className="my-3 flex items-center gap-4 pb-4">
                  <div className="h-px flex-1 bg-slate-300" />
                  <div className="text-sm font-bold uppercase tracking-[0.2em] text-slate-500">
                    {category.category}
                  </div>
                  <div className="h-px flex-1 bg-slate-300" />
                </div>

                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-3">
                  {category.items.map((element: BeerItem, index) => (
                    <Beer
                      key={`${category.category}-${index}`}
                      name={element.name}
                      image_url={element.image_url ?? ''}
                      brewery={element.brewery_name}
                      type={element.style}
                      abv={element.abv}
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
                  <Review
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
