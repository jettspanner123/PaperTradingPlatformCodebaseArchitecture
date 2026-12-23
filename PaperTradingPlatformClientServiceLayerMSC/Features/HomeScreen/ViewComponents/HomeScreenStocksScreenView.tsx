import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";

interface MarketIndexItem {
  name: string;
  value: string;
  change: string;
  isPositive: boolean;
}

interface PopularStockItem {
  ticker: string;
  name: string;
  price: string;
  change: string;
  isPositive: boolean;
  sparkline: string;
}

interface MostBoughtItem {
  initials: string;
  ticker: string;
  name: string;
  buys: string;
  price: string;
  change: string;
  isPositive: boolean;
}

interface MoverItem {
  ticker: string;
  name: string;
  price: string;
  change: string;
  isPositive: boolean;
}

type SectorFilter = "all" | "tech" | "finance" | "consumer";

interface AllStockItem {
  ticker: string;
  name: string;
  price: string;
  change: string;
  isPositive: boolean;
  sector: Exclude<SectorFilter, "all">;
}

const MARKET_INDICES: MarketIndexItem[] = [
  { name: "NIFTY 50", value: "24,380.45", change: "+0.84%", isPositive: true },
  { name: "SENSEX", value: "80,142.10", change: "+1.12%", isPositive: true },
  { name: "BANK NIFTY", value: "52,190.55", change: "-0.22%", isPositive: false },
];

const POPULAR_STOCKS: PopularStockItem[] = [
  {
    ticker: "RELIANCE",
    name: "Reliance Ind.",
    price: "₹2,948.50",
    change: "+1.84%",
    isPositive: true,
    sparkline: "M0,22 L20,19 L40,21 L60,14 L80,15 L100,8 L120,4",
  },
  {
    ticker: "TCS",
    name: "Tata Consultancy",
    price: "₹4,182.75",
    change: "+2.41%",
    isPositive: true,
    sparkline: "M0,20 L20,18 L40,16 L60,17 L80,12 L100,10 L120,6",
  },
  {
    ticker: "INFY",
    name: "Infosys Ltd.",
    price: "₹1,894.30",
    change: "+1.62%",
    isPositive: true,
    sparkline: "M0,21 L20,22 L40,17 L60,15 L80,14 L100,11 L120,8",
  },
  {
    ticker: "TATAMOTORS",
    name: "Tata Motors",
    price: "₹942.18",
    change: "-1.35%",
    isPositive: false,
    sparkline: "M0,8 L20,10 L40,9 L60,15 L80,17 L100,20 L120,23",
  },
];

const MOST_BOUGHT: MostBoughtItem[] = [
  {
    initials: "RE",
    ticker: "RELIANCE",
    name: "Reliance Ind.",
    buys: "18.4k buys",
    price: "₹2,948.50",
    change: "+1.84%",
    isPositive: true,
  },
  {
    initials: "TC",
    ticker: "TCS",
    name: "Tata Consultancy",
    buys: "14.1k buys",
    price: "₹4,182.75",
    change: "+2.41%",
    isPositive: true,
  },
  {
    initials: "TM",
    ticker: "TATAMOTORS",
    name: "Tata Motors",
    buys: "11.9k buys",
    price: "₹942.18",
    change: "-1.35%",
    isPositive: false,
  },
  {
    initials: "HD",
    ticker: "HDFCBANK",
    name: "HDFC Bank",
    buys: "9.6k buys",
    price: "₹1,684.20",
    change: "+0.96%",
    isPositive: true,
  },
];

const GAINERS: MoverItem[] = [
  { ticker: "ZOMATO", name: "Zomato Ltd.", price: "₹264.15", change: "+9.42%", isPositive: true },
  { ticker: "TRENT", name: "Trent Ltd.", price: "₹6,840.00", change: "+6.85%", isPositive: true },
  { ticker: "BEL", name: "Bharat Electronics", price: "₹312.70", change: "+5.18%", isPositive: true },
  { ticker: "ADANIPORTS", name: "Adani Ports", price: "₹1,416.45", change: "+4.77%", isPositive: true },
];

const LOSERS: MoverItem[] = [
  { ticker: "INDUSINDBK", name: "IndusInd Bank", price: "₹1,020.14", change: "-4.60%", isPositive: false },
  { ticker: "ASIANPAINT", name: "Asian Paints", price: "₹2,476.82", change: "-3.12%", isPositive: false },
  { ticker: "WIPRO", name: "Wipro Ltd.", price: "₹572.30", change: "-2.45%", isPositive: false },
  { ticker: "TATAMOTORS", name: "Tata Motors", price: "₹942.18", change: "-1.35%", isPositive: false },
];

const SECTOR_CHIPS: { key: SectorFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "tech", label: "Tech" },
  { key: "finance", label: "Finance" },
  { key: "consumer", label: "Consumer" },
];

const ALL_STOCKS: AllStockItem[] = [
  { ticker: "TCS", name: "Tata Consultancy", price: "₹4,182.75", change: "+2.41%", isPositive: true, sector: "tech" },
  { ticker: "INFY", name: "Infosys Ltd.", price: "₹1,894.30", change: "+1.62%", isPositive: true, sector: "tech" },
  { ticker: "ZOMATO", name: "Zomato Ltd.", price: "₹264.15", change: "+9.42%", isPositive: true, sector: "consumer" },
  { ticker: "HDFCBANK", name: "HDFC Bank", price: "₹1,684.20", change: "+0.96%", isPositive: true, sector: "finance" },
  { ticker: "ICICIBANK", name: "ICICI Bank", price: "₹1,298.80", change: "-0.38%", isPositive: false, sector: "finance" },
];

export default function HomeScreenStocksScreenView(): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState("");
  const [moverTab, setMoverTab] = useState<"gainers" | "losers">("gainers");
  const [selectedSector, setSelectedSector] = useState<SectorFilter>("all");

  const activeMovers = moverTab === "gainers" ? GAINERS : LOSERS;

  const filteredStocks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_STOCKS.filter((stock) => {
      const matchesSector =
        selectedSector === "all" || stock.sector === selectedSector;
      const matchesSearch =
        q.length === 0 ||
        stock.ticker.toLowerCase().includes(q) ||
        stock.name.toLowerCase().includes(q);
      return matchesSector && matchesSearch;
    });
  }, [searchQuery, selectedSector]);

  return (
    <ScrollView
      className="flex-1 bg-black"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingTop: insets.top + 16,
        paddingBottom: insets.bottom + 108,
        paddingHorizontal: 16,
        gap: 28,
      }}
    >
      {/* Paper Trading Hero Snapshot */}
      <View className="gap-3">
        <View className="w-full rounded-[24px] border border-[#2E2E33] bg-[#1B1B1E] p-4 gap-3">
          <View className="gap-1">
            <Text
              style={{ fontFamily: "Inter_400Regular" }}
              className="text-[12px] leading-[16px] text-[#ACAAAE]"
            >
              Available virtual money
            </Text>
            <Text
              style={{ fontFamily: "Inter_500Medium" }}
              className="text-[30px] leading-[36px] tracking-[-0.4px] text-[#F3F0F4]"
            >
              ₹1,00,000.00
            </Text>
          </View>

          <Pressable className="w-full items-center justify-center rounded-full bg-white px-6 py-3 active:opacity-90">
            <Text
              style={{ fontFamily: "Inter_500Medium" }}
              className="text-[14px] leading-[18px] text-black"
            >
              Buy paper stocks
            </Text>
          </Pressable>
        </View>

        {/* Inline Stock Search */}
        <View className="flex-row items-center rounded-full border border-[#2E2E33] bg-[#1B1B1E] px-4 py-3 gap-2.5">
          <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
            <Circle cx={11} cy={11} r={7} stroke="#ACAAAE" strokeWidth={1.8} />
            <Path
              d="M20 20L16.2 16.2"
              stroke="#ACAAAE"
              strokeWidth={1.8}
              strokeLinecap="round"
            />
          </Svg>
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search NSE tickers or companies (e.g. RELIANCE, TCS)"
            placeholderTextColor="#ACAAAE"
            style={{ fontFamily: "Inter_400Regular" }}
            className="flex-1 text-[14px] text-[#F3F0F4]"
          />
        </View>
      </View>

      {/* Indian Market Indices Strip */}
      <View className="flex-row items-stretch gap-2">
        {MARKET_INDICES.map((indexItem) => (
          <View
            key={indexItem.name}
            className="flex-1 justify-between gap-1 rounded-[16px] border border-[#2E2E33] bg-[#1B1B1E] p-3"
          >
            <Text
              style={{ fontFamily: "Inter_500Medium" }}
              className="text-[11px] leading-[14px] text-[#ACAAAE]"
            >
              {indexItem.name}
            </Text>
            <Text
              style={{ fontFamily: "Inter_500Medium" }}
              className="text-[13px] leading-[18px] text-[#F3F0F4]"
            >
              {indexItem.value}
            </Text>
            <Text
              style={{ fontFamily: "Inter_500Medium" }}
              className={`text-[12px] leading-[16px] ${
                indexItem.isPositive ? "text-[#5AF0B3]" : "text-[#FFB4AB]"
              }`}
            >
              {indexItem.change}
            </Text>
          </View>
        ))}
      </View>

      {/* Popular Indian Stocks */}
      <View className="gap-3">
        <View className="flex-row items-baseline justify-between gap-2">
          <Text
            style={{ fontFamily: "Inter_500Medium" }}
            className="text-[20px] leading-[26px] tracking-[-0.15px] text-[#F3F0F4]"
          >
            Popular Indian stocks
          </Text>
          <Text
            style={{ fontFamily: "Inter_500Medium" }}
            className="text-[12px] leading-[14px] text-[#ACAAAE]"
          >
            Live paper quotes
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 12 }}
        >
          {POPULAR_STOCKS.map((stock) => (
            <Pressable
              key={stock.ticker}
              className="w-40 justify-between gap-2 rounded-[16px] border border-[#2E2E33] bg-[#1F1F22] p-4 active:bg-[#2A2A2D]"
            >
              <View className="flex-row items-center justify-between gap-1">
                <Text
                  style={{ fontFamily: "Inter_500Medium" }}
                  className="text-[13px] leading-[18px] text-[#F3F0F4]"
                >
                  {stock.ticker}
                </Text>
                <Text
                  style={{ fontFamily: "Inter_500Medium" }}
                  className={`text-[12px] leading-[16px] ${
                    stock.isPositive ? "text-[#5AF0B3]" : "text-[#FFB4AB]"
                  }`}
                >
                  {stock.change}
                </Text>
              </View>

              <View className="h-7 w-full justify-center">
                <Svg width="100%" height={28} viewBox="0 0 120 28">
                  <Path
                    d={stock.sparkline}
                    fill="none"
                    stroke={stock.isPositive ? "#5AF0B3" : "#FFB4AB"}
                    strokeWidth={1.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
              </View>

              <View>
                <Text
                  style={{ fontFamily: "Inter_400Regular" }}
                  className="text-[12px] leading-[16px] text-[#ACAAAE]"
                  numberOfLines={1}
                >
                  {stock.name}
                </Text>
                <Text
                  style={{ fontFamily: "Inter_500Medium" }}
                  className="mt-1 text-[16px] leading-[22px] text-[#F3F0F4]"
                >
                  {stock.price}
                </Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Most Bought Today */}
      <View className="gap-3">
        <View className="flex-row items-baseline justify-between gap-2">
          <Text
            style={{ fontFamily: "Inter_500Medium" }}
            className="text-[20px] leading-[26px] tracking-[-0.15px] text-[#F3F0F4]"
          >
            Most bought today
          </Text>
          <Text
            style={{ fontFamily: "Inter_500Medium" }}
            className="text-[12px] leading-[14px] text-[#ACAAAE]"
          >
            Top paper orders
          </Text>
        </View>

        <View className="w-full overflow-hidden rounded-[16px] border border-[#2E2E33] bg-[#1B1B1E]">
          {MOST_BOUGHT.map((item, idx) => (
            <View
              key={item.ticker}
              className={`flex-row items-center justify-between gap-3 px-4 py-3 ${
                idx < MOST_BOUGHT.length - 1 ? "border-b border-[#2E2E33]" : ""
              }`}
            >
              <View className="flex-1 flex-row items-center gap-3">
                <View className="h-10 w-10 items-center justify-center rounded-full border border-[#2E2E33] bg-[#2A2A2D]">
                  <Text
                    style={{ fontFamily: "Inter_500Medium" }}
                    className="text-[12px] text-[#F3F0F4]"
                  >
                    {item.initials}
                  </Text>
                </View>

                <View className="flex-1">
                  <Text
                    style={{ fontFamily: "Inter_500Medium" }}
                    className="text-[14px] leading-[20px] text-[#F3F0F4]"
                  >
                    {item.ticker}
                  </Text>
                  <Text
                    style={{ fontFamily: "Inter_400Regular" }}
                    className="text-[12px] leading-[16px] text-[#ACAAAE]"
                    numberOfLines={1}
                  >
                    {item.name} · {item.buys}
                  </Text>
                </View>
              </View>

              <View className="flex-row items-center gap-3">
                <View className="items-end">
                  <Text
                    style={{ fontFamily: "Inter_500Medium" }}
                    className="text-[14px] leading-[18px] text-[#F3F0F4]"
                  >
                    {item.price}
                  </Text>
                  <Text
                    style={{ fontFamily: "Inter_500Medium" }}
                    className={`text-[12px] leading-[16px] ${
                      item.isPositive ? "text-[#5AF0B3]" : "text-[#FFB4AB]"
                    }`}
                  >
                    {item.change}
                  </Text>
                </View>

                <Pressable className="rounded-full bg-white px-3 py-1.5 active:opacity-90">
                  <Text
                    style={{ fontFamily: "Inter_500Medium" }}
                    className="text-[12px] leading-[14px] text-black"
                  >
                    Buy
                  </Text>
                </Pressable>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Top Movers (Gainers / Losers Switcher) */}
      <View className="gap-3">
        <View className="flex-row items-center justify-between gap-2">
          <Text
            style={{ fontFamily: "Inter_500Medium" }}
            className="text-[20px] leading-[26px] tracking-[-0.15px] text-[#F3F0F4]"
          >
            Top movers
          </Text>

          <View className="flex-row items-center gap-1 rounded-full border border-[#2E2E33] bg-[#1B1B1E] p-1">
            <Pressable
              onPress={() => setMoverTab("gainers")}
              className={`rounded-full px-3 py-1 ${
                moverTab === "gainers" ? "bg-white" : ""
              }`}
            >
              <Text
                style={{ fontFamily: "Inter_500Medium" }}
                className={`text-[12px] leading-[14px] ${
                  moverTab === "gainers" ? "text-black" : "text-[#ACAAAE]"
                }`}
              >
                Gainers
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setMoverTab("losers")}
              className={`rounded-full px-3 py-1 ${
                moverTab === "losers" ? "bg-white" : ""
              }`}
            >
              <Text
                style={{ fontFamily: "Inter_500Medium" }}
                className={`text-[12px] leading-[14px] ${
                  moverTab === "losers" ? "text-black" : "text-[#ACAAAE]"
                }`}
              >
                Losers
              </Text>
            </Pressable>
          </View>
        </View>

        <View className="flex-row flex-wrap justify-between gap-y-2">
          {activeMovers.map((mover) => (
            <Pressable
              key={mover.ticker}
              className="w-[48.8%] justify-between gap-2 rounded-[16px] border border-[#2E2E33] bg-[#1B1B1E] p-3 active:bg-[#1F1F22]"
            >
              <View className="flex-row items-center justify-between gap-1">
                <Text
                  style={{ fontFamily: "Inter_500Medium" }}
                  className="text-[13px] leading-[20px] text-[#F3F0F4]"
                >
                  {mover.ticker}
                </Text>
                <View
                  className={`rounded-full px-2 py-0.5 ${
                    mover.isPositive ? "bg-[#1C503A]" : "bg-[#4D161A]"
                  }`}
                >
                  <Text
                    style={{ fontFamily: "Inter_500Medium" }}
                    className={`text-[11px] leading-[14px] ${
                      mover.isPositive ? "text-[#B8EFD1]" : "text-[#FFDAD6]"
                    }`}
                  >
                    {mover.change}
                  </Text>
                </View>
              </View>

              <View>
                <Text
                  style={{ fontFamily: "Inter_400Regular" }}
                  className="text-[12px] leading-[16px] text-[#ACAAAE]"
                  numberOfLines={1}
                >
                  {mover.name}
                </Text>
                <Text
                  style={{ fontFamily: "Inter_500Medium" }}
                  className="mt-1 text-[14px] leading-[18px] text-[#F3F0F4]"
                >
                  {mover.price}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      </View>

      {/* All NSE Stocks Live Prices */}
      <View className="gap-3">
        <View className="flex-row items-baseline justify-between gap-2">
          <Text
            style={{ fontFamily: "Inter_500Medium" }}
            className="text-[20px] leading-[26px] tracking-[-0.15px] text-[#F3F0F4]"
          >
            All NSE stocks
          </Text>
          <Text
            style={{ fontFamily: "Inter_500Medium" }}
            className="text-[12px] leading-[14px] text-[#ACAAAE]"
          >
            Tap any stock to buy
          </Text>
        </View>

        {/* Sector Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8 }}
        >
          {SECTOR_CHIPS.map((chip) => {
            const isSelected = selectedSector === chip.key;
            return (
              <Pressable
                key={chip.key}
                onPress={() => setSelectedSector(chip.key)}
                className={`rounded-full px-3.5 py-1.5 ${
                  isSelected
                    ? "bg-white"
                    : "border border-[#2E2E33] bg-[#1B1B1E]"
                }`}
              >
                <Text
                  style={{ fontFamily: "Inter_500Medium" }}
                  className={`text-[12px] leading-[14px] ${
                    isSelected ? "text-black" : "text-[#ACAAAE]"
                  }`}
                >
                  {chip.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* All Stocks List */}
        <View className="w-full overflow-hidden rounded-[16px] border border-[#2E2E33] bg-[#1B1B1E]">
          {filteredStocks.map((stock, idx) => (
            <Pressable
              key={stock.ticker}
              className={`flex-row items-center justify-between gap-3 px-4 py-3 active:bg-[#1F1F22] ${
                idx < filteredStocks.length - 1
                  ? "border-b border-[#2E2E33]"
                  : ""
              }`}
            >
              <View>
                <Text
                  style={{ fontFamily: "Inter_500Medium" }}
                  className="text-[14px] leading-[20px] text-[#F3F0F4]"
                >
                  {stock.ticker}
                </Text>
                <Text
                  style={{ fontFamily: "Inter_400Regular" }}
                  className="text-[12px] leading-[16px] text-[#ACAAAE]"
                >
                  {stock.name}
                </Text>
              </View>

              <View className="items-end">
                <Text
                  style={{ fontFamily: "Inter_500Medium" }}
                  className="text-[14px] leading-[18px] text-[#F3F0F4]"
                >
                  {stock.price}
                </Text>
                <Text
                  style={{ fontFamily: "Inter_500Medium" }}
                  className={`text-[12px] leading-[16px] ${
                    stock.isPositive ? "text-[#5AF0B3]" : "text-[#FFB4AB]"
                  }`}
                >
                  {stock.change}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}
