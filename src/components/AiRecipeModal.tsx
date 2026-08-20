import React, { useState } from 'react';
import {
  X,
  Sparkles,
  ChefHat,
  Clock,
  Flame,
  Users,
  ShoppingBag,
  Check,
  Plus,
  ArrowRight,
  Utensils,
  Lightbulb,
} from 'lucide-react';
import { AiRecipe, Product } from '../types';

interface AiRecipeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddProductsToCart: (products: { product: Product; quantity: number }[]) => void;
}

const QUICK_PROMPTS = [
  '🐟 Pan-Seared Alaskan Salmon with Lemon Garlic Rice',
  '🍝 15-Minute San Marzano Penne Pasta with Fresh Basil',
  '🥑 Gourmet Avocado Sourdough Toast with Poached Eggs',
  '🥩 Grass-Fed Ribeye Steak with Herb Butter & Veggies',
  '🍓 Greek Yogurt Power Bowl with Organic Berries & Honey',
];

export const AiRecipeModal: React.FC<AiRecipeModalProps> = ({
  isOpen,
  onClose,
  onAddProductsToCart,
}) => {
  if (!isOpen) return null;

  const [promptInput, setPromptInput] = useState('');
  const [dietary, setDietary] = useState('Any');
  const [servings, setServings] = useState(2);
  const [maxPrepTime, setMaxPrepTime] = useState(30);

  const [loading, setLoading] = useState(false);
  const [recipe, setRecipe] = useState<AiRecipe | null>(null);
  const [addedSuccess, setAddedSuccess] = useState(false);

  const handleGenerate = async (customPrompt?: string) => {
    const query = customPrompt || promptInput;
    if (!query.trim()) return;

    setLoading(true);
    setRecipe(null);
    setAddedSuccess(false);

    try {
      const res = await fetch('/api/ai/recipe-suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mealIdea: query,
          dietary,
          servings,
          maxPrepTime,
        }),
      });

      const data = await res.json();
      if (data.recipe) {
        setRecipe(data.recipe);
      }
    } catch (err) {
      console.error('Recipe generation failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAllToCart = () => {
    if (!recipe) return;

    const itemsToAdd: { product: Product; quantity: number }[] = [];
    (recipe.ingredients || []).forEach((ing) => {
      if (ing.matchedProduct) {
        itemsToAdd.push({
          product: ing.matchedProduct,
          quantity: 1,
        });
      }
    });

    if (itemsToAdd.length > 0) {
      onAddProductsToCart(itemsToAdd);
      setAddedSuccess(true);
      setTimeout(() => {
        setAddedSuccess(false);
      }, 3000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div
        id="ai-recipe-modal-card"
        className="bg-white rounded-3xl max-w-3xl w-full my-6 shadow-2xl border border-slate-100 overflow-hidden relative flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500 flex items-center justify-center text-white shadow-md shadow-emerald-200/50">
              <Sparkles className="w-5 h-5 fill-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-lg text-slate-900 leading-none">
                  AI Chef & Smart Recipe Cart
                </h2>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                  Gemini 3.7 AI
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium mt-1">
                Tell us what you crave — we generate the recipe and match ingredients directly from our grocery aisles!
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white border border-slate-200 text-slate-400 hover:text-slate-900 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs">
          {/* Prompt Creator Box */}
          <div className="bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-100 space-y-3">
            <div className="relative">
              <input
                type="text"
                placeholder="What would you like to cook? (e.g., Quick high-protein salmon dinner for 2)..."
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                className="w-full pl-4 pr-24 py-3 rounded-full bg-white border border-slate-200 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium shadow-2xs"
              />
              <button
                type="button"
                onClick={() => handleGenerate()}
                disabled={loading || !promptInput.trim()}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 px-4 py-2 rounded-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white font-bold text-xs transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                {loading ? (
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Create</span>
                  </>
                )}
              </button>
            </div>

            {/* Quick Inspiration Chips */}
            <div className="space-y-1.5 pt-1">
              <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
                <Lightbulb className="w-3.5 h-3.5 text-emerald-500" /> Or pick a curated idea:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => {
                      setPromptInput(prompt);
                      handleGenerate(prompt);
                    }}
                    className="px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/50 text-[11px] font-medium text-slate-700 transition-all text-left truncate max-w-full cursor-pointer shadow-2xs"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Loading Animation State */}
          {loading && (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 animate-bounce">
                <ChefHat className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-sm text-slate-800">
                FreshCart AI Chef is crafting your recipe...
              </h3>
              <p className="text-xs text-slate-400 max-w-xs">
                Scanning supermarket inventory and matching local organic produce and meats.
              </p>
            </div>
          )}

          {/* Generated Recipe View */}
          {recipe && !loading && (
            <div className="space-y-5 animate-in fade-in duration-300">
              {/* Recipe Meta Header */}
              <div className="bg-white p-5 rounded-3xl border border-slate-100 space-y-3 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">
                    {recipe.difficulty} Recipe
                  </span>
                  <div className="flex items-center gap-3 text-[11px] text-slate-500 font-medium">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" /> Prep: {recipe.prepTime} • Cook: {recipe.cookTime}
                    </span>
                    <span className="flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5 text-amber-500" /> {recipe.caloriesPerServing} kcal / serving
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-slate-400" /> {recipe.servings} Servings
                    </span>
                  </div>
                </div>

                <h3 className="text-xl sm:text-2xl font-bold text-slate-900 leading-tight">
                  {recipe.title}
                </h3>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                  {recipe.description}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(recipe.dietaryTags || []).map((tag) => (
                    <span key={tag} className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Ingredients & Store Product Matches */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <Utensils className="w-4 h-4 text-emerald-600" />
                    <span>Ingredients from FreshCart Supermarket ({(recipe.ingredients || []).length})</span>
                  </h4>
                  <span className="text-xs font-bold text-emerald-600">
                    Est. Basket Cost: ${(recipe.estimatedTotalCost || 0).toFixed(2)}
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-2.5">
                  {(recipe.ingredients || []).map((ing, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-2xl border border-slate-100 bg-slate-50 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        {ing.matchedProduct ? (
                          <img
                            src={ing.matchedProduct.image}
                            alt={ing.matchedProduct.name}
                            className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-xl bg-slate-200 flex items-center justify-center text-slate-500 font-bold shrink-0">
                            🌿
                          </div>
                        )}
                        <div>
                          <h5 className="font-bold text-slate-900 truncate max-w-[160px]">
                            {ing.matchedProduct?.name || ing.name}
                          </h5>
                          <p className="text-[11px] text-slate-400 font-medium">
                            Need: {ing.quantity} {ing.matchedProduct && `(${ing.matchedProduct.unit})`}
                          </p>
                        </div>
                      </div>

                      {ing.matchedProduct ? (
                        <span className="font-bold text-emerald-600 shrink-0">
                          ${ing.matchedProduct.price.toFixed(2)}
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400 font-medium">Pantry item</span>
                      )}
                    </div>
                  ))}
                </div>

                {/* 1-Click Add Bundle to Cart */}
                <div className="pt-2">
                  <button
                    onClick={handleAddAllToCart}
                    className={`w-full py-3.5 px-4 rounded-full font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      addedSuccess
                        ? 'bg-emerald-700 text-white shadow-emerald-200/50'
                        : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-200/50'
                    }`}
                  >
                    {addedSuccess ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>✓ Added All Recipe Ingredients to Your Cart!</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" />
                        <span>1-Click Add All Ingredients to Cart (${(recipe.estimatedTotalCost || 0).toFixed(2)})</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Step-by-Step Cooking Instructions */}
              <div className="space-y-3 pt-3 border-t border-slate-100">
                <h4 className="font-bold text-sm text-slate-900">
                  Step-by-Step Cooking Instructions
                </h4>

                <div className="space-y-2.5">
                  {(recipe.instructions || []).map((step, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-slate-700 leading-relaxed text-xs">
                      <span className="w-6 h-6 rounded-full bg-emerald-500 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
