'use client'
import { Demo } from "@/components/demo";
import { Button } from "@/components/ui/button";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import Balancer from "react-wrap-balancer";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogFooter,
} from "@/components/ui/dialog";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

export const runtime = "edge";


function CancelContent({ email, setCancelOpen, startTime }: { email: string, setCancelOpen: (open: boolean) => void, startTime: string }) {
	const queryClient = useQueryClient();
	const router = useRouter();
	const { mutate: cancelSession, isPending: isCancelling } = useMutation({
		mutationFn: async ({ email, startTime }: { email: string; startTime: string }) => {
			const response = await fetch("/api/booking", {
				method: "POST", // Or DELETE if your API is RESTful
				body: JSON.stringify({
					action: "cancel",
					email,
					startTime,
				}),
			});
	
			if (!response.ok) {
				const error = await response.json();
				throw new Error(error.message || "Failed to cancel appointment");
			}
	
			return response.json();
		},
		onSuccess: () => {
			toast.success("Appointment cancelled successfully.");
			setCancelOpen(false);
			router.push("/");
			queryClient.invalidateQueries({
				queryKey: ["availability"],
			});
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
	
	return (
		<DialogContent className="sm:max-w-[425px]">
			<DialogHeader className="items-center text-center">
				<div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
					<svg
						className="h-8 w-8 text-red-600 dark:text-red-400"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24"
						aria-hidden="true"
					>
						<path
							strokeLinecap="round"
							strokeLinejoin="round"
							strokeWidth={2}
							d="M6 18L18 6M6 6l12 12"
						/>
					</svg>
				</div>
				<DialogTitle className="text-lg lg:text-xl font-bold">
					Cancel Meeting
				</DialogTitle>
				<DialogDescription className="text-center">
					Are you sure you want to cancel this meeting?
				</DialogDescription>
			</DialogHeader>
			<DialogFooter className="flex justify-center mt-6 gap-4">
				<Button 
					disabled={isCancelling}
					onClick={() => cancelSession({ email, startTime })}
				>
					{isCancelling ? "Canceling..." : "Cancel Meeting"}
				</Button>
				<Button variant="destructive" onClick={() => setCancelOpen(false)}>
					Close
				</Button>
			</DialogFooter>
		</DialogContent>
	);
}


export default function Home() {
	const searchParams = useSearchParams();
	const email = searchParams.get("email");
	const time = searchParams.get("time");
	
	const startTimeDate = new Date(Number(time));
	const startTime = isNaN(startTimeDate.getTime()) ? "" : startTimeDate.toISOString();

	const formatEpochForDisplay = (epoch: number): string => {
		return new Date(epoch).toLocaleString(undefined, {
			weekday: 'short',
			month: 'short',
			day: 'numeric',
			hour: 'numeric',
			minute: 'numeric',
		});
	};

	const [rescheduleOpen, setRescheduleOpen] = useState(false);
	const [cancelOpen, setCancelOpen] = useState(false);

	
	return (
		<main className="flex min-h-screen flex-col py-24 px-5 gap-8 max-w-5xl mx-auto">
			<div className="flex flex-col gap-2 items-center lg:px-10">
				<h1 className="font-bold text-xl lg:text-4xl">Manage Booking</h1>
				<h2 className="font-medium text-xl text-muted-foreground text-center px-10">
					<Balancer>
						Booking for: {email} at {formatEpochForDisplay(Number(time))}
					</Balancer>
				</h2>
			</div>
			<div className="flex  gap-4 max-w-[280px] mx-auto">
				<Button
					variant="default"
					onClick={() => {
						setRescheduleOpen(true);
					}}
				>
					Reschedule
				</Button>
				<Button
					variant="destructive"
					onClick={() => setCancelOpen(true)}
				>
					Cancel
				</Button>
			</div>
			{rescheduleOpen && (
				<div className="my-4">
					<Suspense>
						<Demo />
					</Suspense>
				</div>
			)}

			<Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
				<CancelContent 
					email={email || ""} 
					setCancelOpen={setCancelOpen} 
					startTime={startTime || ""} 
				/>
			</Dialog>
		</main>
	);
}
