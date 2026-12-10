"use client";

import React, { useState } from "react";
import {
  Check,
  ChefHat,
  Clock,
  Flame,
  Plus,
  ShoppingCart,
  ThumbsDown,
  ThumbsUp,
  Trophy,
  Utensils,
} from "lucide-react";
import type {
  DinnerOption,
  DinnerVote,
  GroceryItem,
  HouseholdMember,
} from "@/types/supabase";
import { MediaBox } from "./MediaBox";

interface DinnerSwipeTabProps {
  options: DinnerOption[];
  votes: DinnerVote[];
  members: HouseholdMember[];
  activeMember: HouseholdMember;
  groceries: GroceryItem[];
  onVote: (optionId: string, vote: "yes" | "no") => void;
  onAddIngredientsToGrocery: (ingredients: string[]) => void;
  onToggleGrocery: (id: string) => void;
  onAddGroceryItem: (name: string) => void;
  onAddMeal: (meal: {
    title: string;
    prepTimeMins: number;
    tags: string[];
    ingredients: string[];
  }) => void;
}

export function DinnerSwipeTab({
  options,
  votes,
  members,
  activeMember,
  groceries,
  onVote,
  onAddIngredientsToGrocery,
  onToggleGrocery,
  onAddGroceryItem,
  onAddMeal,
}: DinnerSwipeTabProps) {
  const [newItem, setNewItem] = useState("");
  const [addedWinnerIngredients, setAddedWinnerIngredients] = useState(false);
  const [showAddMeal, setShowAddMeal] = useState(false);
  const [mealTitle, setMealTitle] = useState("");
  const [mealPrepMins, setMealPrepMins] = useState("30");
  const [mealIngredients, setMealIngredients] = useState("");

  // Determine unvoted options for activeMember
  const unvotedOptions = options.filter(
    (opt) =>
      !votes.some(
        (v) => v.dinner_option_id === opt.id && v.member_id === activeMember.id
      )
  );
  const currentCard = unvotedOptions[0] || null;

  // Consensus calculation
  const majorityNeeded = Math.ceil(members.length / 2);
  const optionScores = options.map((opt) => {
    const yesCount = votes.filter(
      (v) => v.dinner_option_id === opt.id && v.vote === "yes"
    ).length;
    return { option: opt, yesCount };
  });
  const sortedByVotes = [...optionScores].sort(
    (a, b) => b.yesCount - a.yesCount
  );
  const winner =
    sortedByVotes[0] && sortedByVotes[0].yesCount >= majorityNeeded
      ? sortedByVotes[0]
      : null;

  const uniqueVotersCount = new Set(votes.map((v) => v.member_id)).size;

  const handleAddCustomGrocery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.trim()) return;
    onAddGroceryItem(newItem.trim());
    setNewItem("");
  };

  return (
    <div className="space-y-5">
      {/* Consensus Banner */}
      <div className="bg-white rounded-3xl border border-blue-100 p-4 shadow-sm flex items-center justify-between">
        <div>
          <p className="text-xs font-bold text-[#1D4ED8] uppercase tracking-wider">
            2:00 PM Dinner Bridge
          </p>
          <p className="text-sm font-bold text-[#0F172A]">
            {uniqueVotersCount}/{members.length} family members voted
          </p>
        </div>
        <div className="px-3 py-1.5 rounded-full bg-[#EFF6FF] text-[#1D4ED8] text-xs font-bold">
          {majorityNeeded} Yes = Locked
        </div>
      </div>

      {/* Tonight's Winning Dinner */}
      {winner && (
        <section className="bg-gradient-to-br from-[#1D4ED8] to-[#2563EB] text-white rounded-3xl p-5 shadow-md space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/20 text-xs font-bold">
              <Trophy className="w-3.5 h-3.5 text-amber-300" />
              Tonight&apos;s Winning Dinner
            </span>
            <span className="text-xs font-semibold text-blue-100">
              {winner.yesCount}/{members.length} Yes Votes
            </span>
          </div>
          <h3 className="text-xl font-extrabold">{winner.option.title}</h3>
          <p className="text-xs text-blue-100">
            Prep time: {winner.option.prep_time_mins} mins •{" "}
            {winner.option.ingredients.length} ingredients
          </p>
          <button
            type="button"
            disabled={addedWinnerIngredients}
            onClick={() => {
              onAddIngredientsToGrocery(winner.option.ingredients);
              setAddedWinnerIngredients(true);
            }}
            className="w-full min-h-[44px] rounded-2xl bg-white text-[#1D4ED8] font-bold text-sm flex items-center justify-center gap-2 shadow-sm disabled:opacity-75 transition active:scale-[0.98]"
          >
            {addedWinnerIngredients ? (
              <>
                <Check className="w-4 h-4 text-[#10B981]" />
                Ingredients Added to Shopping List
              </>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4" />
                Add Missing Ingredients to Shopping List
              </>
            )}
          </button>
        </section>
      )}

      {/* Swipeable Meal Card Stack */}
      <section className="bg-white rounded-3xl border border-blue-100 p-4 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
            <ChefHat className="w-5 h-5 text-[#1D4ED8]" />
            Dinner Swipe Deck
          </h2>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#475569] font-medium">
              {unvotedOptions.length} left
            </span>
            <button
              type="button"
              onClick={() => setShowAddMeal((v) => !v)}
              className="px-2.5 py-1 rounded-xl bg-[#EFF6FF] hover:bg-blue-100 text-[#1D4ED8] text-xs font-bold flex items-center gap-1 border border-blue-200"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Meal
            </button>
          </div>
        </div>

        {showAddMeal && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!mealTitle.trim()) return;
              onAddMeal({
                title: mealTitle.trim(),
                prepTimeMins: Math.max(5, Number(mealPrepMins) || 30),
                tags: ["Family Plan"],
                ingredients: mealIngredients
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean),
              });
              setMealTitle("");
              setMealPrepMins("30");
              setMealIngredients("");
              setShowAddMeal(false);
            }}
            className="bg-[#EFF6FF]/60 p-3.5 rounded-2xl border border-blue-100 space-y-2.5"
          >
            <p className="text-xs font-bold text-[#1D4ED8] uppercase tracking-wider">
              Add to Weekly Meal Plan
            </p>
            <input
              type="text"
              required
              value={mealTitle}
              onChange={(e) => setMealTitle(e.target.value)}
              placeholder="Meal name (e.g. Chicken Biryani)"
              className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 text-sm bg-white"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                min={5}
                max={240}
                value={mealPrepMins}
                onChange={(e) => setMealPrepMins(e.target.value)}
                placeholder="Mins"
                className="min-h-[40px] px-3 rounded-xl border border-slate-300 text-sm bg-white"
              />
              <input
                type="text"
                value={mealIngredients}
                onChange={(e) => setMealIngredients(e.target.value)}
                placeholder="Ingredients (comma-separated)"
                className="col-span-2 min-h-[40px] px-3 rounded-xl border border-slate-300 text-sm bg-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddMeal(false)}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-bold"
              >
                Save Meal
              </button>
            </div>
          </form>
        )}

        {currentCard ? (
          <div className="rounded-3xl border border-blue-100 overflow-hidden bg-[#EFF6FF]/40">
            <MediaBox
              alt={currentCard.title}
              aspect="video"
              className="border-b border-blue-100"
            >
              <div className="w-full h-full bg-gradient-to-br from-[#EFF6FF] to-blue-100 flex flex-col items-center justify-center p-4 text-center">
                <div className="w-14 h-14 rounded-2xl bg-white shadow-sm flex items-center justify-center text-[#1D4ED8] mb-2">
                  {currentCard.title.toLowerCase().includes("braai") ? (
                    <Flame className="w-7 h-7 text-amber-500" />
                  ) : (
                    <Utensils className="w-7 h-7" />
                  )}
                </div>
                <span className="text-xs font-bold text-[#1D4ED8] uppercase tracking-wider">
                  Mzansi Kitchen
                </span>
              </div>
            </MediaBox>

            <div className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-lg font-extrabold text-[#0F172A]">
                  {currentCard.title}
                </h3>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#475569] bg-white px-2.5 py-1 rounded-full border border-slate-200 shrink-0">
                  <Clock className="w-3.5 h-3.5 text-[#2563EB]" />
                  {currentCard.prep_time_mins}m
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {currentCard.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-0.5 rounded-full bg-white border border-blue-200 text-[#1D4ED8] text-[11px] font-semibold"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onVote(currentCard.id, "no")}
                  className="min-h-[48px] rounded-2xl bg-white border border-slate-300 text-[#475569] font-bold text-sm flex items-center justify-center gap-2 hover:bg-slate-50 active:scale-95 transition"
                >
                  <ThumbsDown className="w-4 h-4" />
                  Pass
                </button>
                <button
                  type="button"
                  onClick={() => onVote(currentCard.id, "yes")}
                  className="min-h-[48px] rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm active:scale-95 transition"
                >
                  <ThumbsUp className="w-4 h-4" />
                  Vote Yes
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-6 rounded-2xl bg-[#EFF6FF] text-center space-y-1">
            <p className="text-sm font-bold text-[#1D4ED8]">
              All caught up, {activeMember.display_name}!
            </p>
            <p className="text-xs text-[#475569]">
              You&apos;ve voted on all dinner options for tonight.
            </p>
          </div>
        )}
      </section>

      {/* Auto-Grocery List */}
      <section className="bg-white rounded-3xl border border-blue-100 p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-[#1D4ED8]" />
            Household Shopping List
          </h2>
          <span className="text-xs font-semibold text-[#475569]">
            {groceries.filter((g) => !g.is_checked).length} remaining
          </span>
        </div>

        <form onSubmit={handleAddCustomGrocery} className="flex gap-2">
          <input
            type="text"
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            placeholder="Add item (e.g. Chakalaka, Charcoal)..."
            className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#2563EB]"
          />
          <button
            type="submit"
            className="min-h-[44px] px-4 rounded-xl bg-[#2563EB] text-white font-bold text-sm flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </form>

        <div className="space-y-1.5">
          {groceries.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onToggleGrocery(item.id)}
              className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl border text-left flex items-center gap-3 transition ${
                item.is_checked
                  ? "bg-slate-50 border-slate-200 text-[#475569] line-through"
                  : "bg-white border-blue-100 text-[#0F172A] hover:bg-[#EFF6FF]/40"
              }`}
            >
              <div
                className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                  item.is_checked
                    ? "bg-[#10B981] border-[#10B981] text-white"
                    : "border-slate-300"
                }`}
              >
                {item.is_checked && <Check className="w-3.5 h-3.5" />}
              </div>
              <span className="text-sm font-medium">{item.item_name}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
