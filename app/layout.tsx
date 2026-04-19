import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";
import type { Metadata } from "next";
import { Providers } from "@/components/providers";
import { ThemeProvider } from "next-themes";
import { Lato as FontSans } from "next/font/google";
import "./globals.css";

import { TooltipProvider } from "@/components/ui/tooltip";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";

const fontSans = FontSans({
	subsets: ["latin"],
	variable: "--font-sans",
	weight: ["100", "300", "400", "700", "900"],
	style: ["normal", "italic"],
});
export const metadata: Metadata = {
	title: "Unblockd",
	description:
		"Book a meeting with Unblockd",
	openGraph: {
		title: "Unblockd",
		description:
			"Book a meeting with Unblockd",
		url: "https://unblockd.vercel.app/",
	},
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en" suppressHydrationWarning>
			<head />
			<body
				className={cn(
					"min-h-screen bg-gray-3 font-sans antialiased", fontSans.className,
					fontSans.variable,
				)}
			>
				<Analytics />
				<SpeedInsights />
				<Providers>
					<ThemeProvider attribute="class" enableSystem disableTransitionOnChange>
						<TooltipProvider delayDuration={0}>
							<Toaster richColors />
							{children}
						</TooltipProvider>
					</ThemeProvider>
				</Providers>
			</body>
		</html>
	);
}
