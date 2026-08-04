import {
  Wallet,
  CreditCard,
  PiggyBank,
  type LucideIcon,
} from "lucide-react";

export const TREND = [
  { m: "Oct", in: 4200, out: 3100 },
  { m: "Nov", in: 4400, out: 3600 },
  { m: "Dec", in: 5100, out: 4700 },
  { m: "Jan", in: 4600, out: 3200 },
  { m: "Feb", in: 4820, out: 3050 },
  { m: "Mar", in: 5240, out: 2980 },
];

export type Account = {
  name: string;
  type: string;
  balance: number;
  icon: LucideIcon;
  tint: string;
  number: string;
};

export const ACCOUNTS: Account[] = [
  {
    name: "Everyday",
    type: "Checking",
    balance: 3820.4,
    icon: Wallet,
    tint: "bg-primary/10 text-primary",
    number: "•••• 4821",
  },
  {
    name: "Sunshine Card",
    type: "Credit",
    balance: -642.15,
    icon: CreditCard,
    tint: "bg-sun/25 text-sun-foreground",
    number: "•••• 7712",
  },
  {
    name: "Campervan jar",
    type: "Savings",
    balance: 9307.95,
    icon: PiggyBank,
    tint: "bg-teal/15 text-teal",
    number: "•••• 0093",
  },
];

export const BUDGETS = [
  { label: "Groceries", spent: 382, total: 500, color: "bg-primary" },
  { label: "Transport", spent: 96, total: 250, color: "bg-teal" },
  { label: "Fun money", spent: 243, total: 300, color: "bg-sun" },
  { label: "Home", spent: 128, total: 400, color: "bg-grape" },
];

export const TRANSACTIONS = [
  { label: "Salary — March", cat: "Income", date: "01 Mar", amount: 4820, up: true },
  { label: "Rent", cat: "Bills", date: "02 Mar", amount: -1450, up: false },
  { label: "Ramen night", cat: "Food", date: "04 Mar", amount: -36.4, up: false },
  { label: "Campervan jar", cat: "Savings", date: "05 Mar", amount: -600, up: false },
  { label: "Refund — Headphones", cat: "Shopping", date: "06 Mar", amount: 129.99, up: true },
  { label: "Coffee club", cat: "Food", date: "07 Mar", amount: -4.8, up: false },
  { label: "Electric bill", cat: "Bills", date: "08 Mar", amount: -88.2, up: false },
  { label: "Freelance gig", cat: "Income", date: "09 Mar", amount: 640, up: true },
  { label: "Bookshop", cat: "Shopping", date: "10 Mar", amount: -27.5, up: false },
];

export type Holding = {
  ticker: string;
  name: string;
  shares: number;
  price: number;
  cost: number;
  sector: string;
};

export const HOLDINGS: Holding[] = [
  { ticker: "AAPL", name: "Apple Inc.", shares: 24, price: 227.4, cost: 168.2, sector: "Tech" },
  { ticker: "MSFT", name: "Microsoft", shares: 12, price: 418.9, cost: 372.1, sector: "Tech" },
  { ticker: "VTI", name: "Vanguard Total Market", shares: 30, price: 268.15, cost: 241.6, sector: "Index" },
  { ticker: "NVDA", name: "NVIDIA", shares: 8, price: 118.6, cost: 141.3, sector: "Tech" },
  { ticker: "KO", name: "Coca-Cola", shares: 40, price: 62.85, cost: 58.4, sector: "Consumer" },
  { ticker: "TLT", name: "20+ Yr Treasury", shares: 18, price: 92.3, cost: 99.7, sector: "Bonds" },
];

export const PORTFOLIO_TREND = [
  { m: "Oct", v: 18240 },
  { m: "Nov", v: 18960 },
  { m: "Dec", v: 18120 },
  { m: "Jan", v: 20340 },
  { m: "Feb", v: 21580 },
  { m: "Mar", v: 22940 },
];

export const GOALS = [
  { label: "Campervan fund", saved: 9308, target: 18000, color: "bg-teal", eta: "Mar 2027" },
  { label: "Emergency buffer", saved: 6400, target: 8000, color: "bg-primary", eta: "Sep 2026" },
  { label: "Japan trip", saved: 1240, target: 4500, color: "bg-sun", eta: "Jan 2027" },
];

export const money = (n: number) =>
  `${n < 0 ? "−" : ""}$${Math.abs(n).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const compact = (n: number) =>
  `${n < 0 ? "−" : ""}$${Math.abs(n).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
