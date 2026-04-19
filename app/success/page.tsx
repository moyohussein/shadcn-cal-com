"use client";

import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function SuccessContent() {
	const searchParams = useSearchParams();
	const email = searchParams.get("email");

	return (
		<div className="relative w-full bg-gray-1 rounded-md lg:max-w-max mx-auto border shadow-sm overflow-hidden">
			<div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-green-200/40 via-transparent to-transparent dark:from-green-900/20 pointer-events-none" />
			<div className="absolute top-0 right-0 w-32 h-32 bg-green-500/5 rounded-full blur-3xl pointer-events-none" />
			<div className="absolute -bottom-16 -left-16 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
			<div className="relative px-8 py-12 flex flex-col items-center gap-6">
				<div className="relative animate-in fade-in zoom-in duration-500">
					<div className="absolute inset-0 bg-green-400/20 rounded-full blur-xl animate-pulse" />
					<div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-green-400 to-emerald-500 shadow-lg shadow-green-500/25">
						<svg
							className="h-8 w-8 text-white animate-draw"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
							aria-hidden="true"
						>
							<path
								className="check-path"
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2.5}
								d="M5 13l4 4L19 7"
							/>
						</svg>
					</div>
				</div>
				<div className="flex flex-col p-4 items-center gap-2 text-center animate-in fade-in slide-in-from-bottom-4 duration-500 delay-150">
					<h1 className="text-xl lg:text-2xl font-bold tracking-tight">
						Meeting Confirmed
					</h1>
					<p className="text-muted-foreground max-w-xs">
						Your meeting has been successfully scheduled. You&apos;ll receive a
						confirmation email in <strong>{email}</strong> with all the details.
					</p>
				</div>
				<div className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-300">
					<Button
						asChild
						className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 border-0 shadow-lg shadow-green-500/20 transition-all hover:scale-105"
					>
						<Link href="/">Book Another Meeting</Link>
					</Button>
				</div>
			</div>
		</div>
	);
}

export default function SuccessPage() {
	return (
		<main className="flex min-h-screen flex-col py-24 px-5 gap-8 max-w-5xl mx-auto">
			<div className="flex flex-col gap-2 items-center lg:px-10">
				<h1 className="font-bold text-xl lg:text-4xl">Meeting Successfully Booked</h1>
			</div>
			<Suspense fallback={<div>Loading...</div>}>
				<SuccessContent />
			</Suspense>
		</main>
	);
}