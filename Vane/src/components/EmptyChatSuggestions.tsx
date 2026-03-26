import { useState } from 'react';
import { 
  Globe, Map as MapIcon, Baby, Asterisk, Wrench, Search, 
  MapPin, ShoppingBag, Heart, BarChart3, Plane, 
  CheckSquare, FileText, ThumbsUp, Scale, DollarSign, Lightbulb,
  ArrowUpRight,
  X
} from 'lucide-react';

const CATEGORIES = [
  {
    id: "Latest News",
    label: "Latest News",
    icon: Globe,
    queries: [
      "Tell me the latest news",
      "Tell me the most important stories in finance and technology",
      "Tell me highlights of what's happening in the world"
    ]
  },
  {
    id: "Plan",
    label: "Plan",
    icon: MapIcon,
    queries: [
      "Make a packing list for a 3-day camping trip in Yosemite in May",
      "Make a dinner cooking plan for this week for a family of 4",
      "Make a plan to save for a down payment on a house"
    ]
  },
  {
    id: "Parenting",
    label: "Parenting",
    icon: Baby,
    queries: [
      "Is it ok to let my child watch TV?",
      "Is it ok that my child just turned one but is still not walking?",
      "Is it ok to let my child play video games?"
    ]
  },

  {
    id: "Troubleshoot",
    label: "Troubleshoot",
    icon: Wrench,
    queries: [
      "How do I fix a leaky faucet?",
      "How do I clean a red wine stain from a shirt?",
      "How do I remove a computer virus?"
    ]
  },
  {
    id: "Research",
    label: "Research",
    icon: Search,
    queries: [
      "Research what ski resort got the most snow this past season",
      "Research the chances of US interest rate decline",
      "Research the impact of automation and robotics on manufacturing jobs"
    ]
  },
  {
    id: "Local",
    label: "Local",
    icon: MapPin,
    queries: [
      "What is happening in my city this weekend?",
      "What are the best shopping spots near me?",
      "What are the latest local news updates in my city?"
    ]
  },
  {
    id: "Shopping",
    label: "Shopping",
    icon: ShoppingBag,
    queries: [
      "What are the best value mirrorless cameras?",
      "What are the top road bikes below $2,000?",
      "What are the best gifts for new moms?"
    ]
  },
  {
    id: "Health",
    label: "Health",
    icon: Heart,
    queries: [
      "What is the best way to improve my memory?",
      "What impact does sleep quality have on overall health?",
      "What are the early warning signs of heart disease?"
    ]
  },
  {
    id: "Analyze",
    label: "Analyze",
    icon: BarChart3,
    queries: [
      "Analyze the attached contract",
      "Analyze the creator economy and estimate the market size in 2030",
      "Analyze the growth of streaming services"
    ]
  },
  {
    id: "Travel",
    label: "Travel",
    icon: Plane,
    queries: [
      "What are must-visit restaurants in Paris?",
      "What are the most popular travel destinations in 2026?",
      "What are the best routes in Europe for a 3-day hiking trip in August?"
    ]
  },
  {
    id: "Fact Check",
    label: "Fact Check",
    icon: CheckSquare,
    queries: [
      "Is it true that cold plunges are healthy?",
      "Is it true that Elon Musk quit DOGE?",
      "Is it true that the USDA really canceled food purchase programs?"
    ]
  },
  {
    id: "Summarize",
    label: "Summarize",
    icon: FileText,
    queries: [
      "Summarize the attached files in detail",
      "Summarize this bloodwork report",
      "Summarize this document in bullet points"
    ]
  },
  {
    id: "Recommend",
    label: "Recommend",
    icon: ThumbsUp,
    queries: [
      "Give me recommendations for best coffee shops to work from in Paris",
      "Give me recommendations for books like The Great Gatsby",
      "Give me recommendations for hiking trails in the US"
    ]
  },
  {
    id: "Compare",
    label: "Compare",
    icon: Scale,
    queries: [
      "Compare the best crypto wallets",
      "Compare OLED and QLED TVs",
      "Compare the best credit cards for travel in 2025"
    ]
  },
  {
    id: "Finance",
    label: "Finance",
    icon: DollarSign,
    queries: [
      "What is the best credit card for cash back rewards?",
      "What are emerging market investment opportunities?",
      "What are the impact of recent economic policies on inflation?"
    ]
  },
  {
    id: "Learn",
    label: "Learn",
    icon: Lightbulb,
    queries: [
      "What is the difference between gelato and ice cream?",
      "What is blockchain?",
      "What is MCP and why is it important to AI advancements?"
    ]
  }
];

export const EmptyChatSuggestions = ({ setInputMessage }: { setInputMessage: (msg: string) => void }) => {
  const [activeCategory, setActiveCategory] = useState<string>("Latest News");
  const [isOpen, setIsOpen] = useState(true);

  if (!isOpen) return null;

  return (
    <div className="relative w-full mt-2 lg:mt-4">
      <div className="w-full">
        <div className="group/primer relative">
          <div dir="ltr" data-orientation="horizontal" className="contents">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-1">
                <div 
                  className="min-w-0 flex-1 overflow-x-auto scrollbar-none" 
                  style={{
                    maskImage: 'linear-gradient(to right, black calc(100% - 24px), transparent)',
                    WebkitMaskImage: 'linear-gradient(to right, black calc(100% - 24px), transparent)'
                  }}
                >
                  <div role="tablist" aria-orientation="horizontal" className="flex flex-row flex-nowrap h-[54px] w-max items-center gap-2 relative">
                    {CATEGORIES.map((category) => {
                       const Icon = category.icon;
                       const isActive = activeCategory === category.id;
                       return (
                         <button
                           key={category.id}
                           type="button"
                           role="tab"
                           aria-selected={isActive}
                           onClick={() => setActiveCategory(category.id)}
                           className={`group reset font-sans font-medium select-none transition-colors duration-300 relative flex gap-1.5 items-center text-sm text-foreground whitespace-nowrap cursor-pointer py-3.5 interactable-alt rounded-lg px-3 h-8
                            ${isActive 
                              ? 'bg-subtle border border-transparent opacity-100' 
                              : 'opacity-80 border border-solid border-subtle hover:bg-subtle'
                            }`}
                         >
                           <Icon className="inline-flex shrink-0" size={18} />
                           {category.label}
                         </button>
                       );
                    })}
                  </div>
                </div>
              </div>
              
              <div>
                <div className="grid">
                  {CATEGORIES.map((category) => {
                    if (activeCategory !== category.id) return null;
                    return (
                      <div key={category.id} className="flex flex-col col-start-1 row-start-1 animate-in fade-in zoom-in-95 duration-200">
                        {category.queries.map((query, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                               setInputMessage(query);
                            }}
                            className="reset interactable group flex w-full items-center text-left py-2 px-2 rounded-lg cursor-pointer transition-colors hover:bg-subtle"
                          >
                            <div className="font-sans text-base text-quiet text-sm">{query}</div>
                            <ArrowUpRight size={16} className="shrink-0 ml-auto text-quiet opacity-0 transition-opacity group-hover:opacity-100" />
                          </button>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
