"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { CalendarDate } from "@internationalized/date";
import type { DateValue } from "@react-aria/calendar";
import { useLocale } from "@react-aria/i18n";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { availableTimes } from "./available-times";
import { EVENT_DURATION, EVENT_BUFFER, BLOCKED_DATES } from "@/lib/config";
import { usePathname, useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";


function RescheduleContent({ setRescheduleOpen }: { setRescheduleOpen: (open: boolean) => void }) {
	const queryClient = useQueryClient();
	const router = useRouter();
	const searchParams = useSearchParams();
	const dateParam = searchParams.get("date") || "";
	const email = searchParams.get("email");
	const time = searchParams.get("time");
	const slotParam = searchParams.get("slot");

	// Guards for invalid dates
	const oldDate = new Date(Number(time));
	console.log(time)
	const startTime = new Date(slotParam || "");

	if (isNaN(oldDate.getTime()) || isNaN(startTime.getTime())) {
		return null;
	}

	const oldStartTime = oldDate.toISOString();
	const endTime = new Date(startTime.getTime() + EVENT_DURATION * 60000);
	const newStartTime = startTime.toISOString();
	const newEndTime = endTime.toISOString();

	const { mutate: rescheduleSession, isPending: isRescheduling } = useMutation({
		mutationFn: async ({ email, oldStartTime, newStartTime, newEndTime }: { email: string; oldStartTime: string; newStartTime: string; newEndTime: string }) => {
			const response = await fetch("/api/booking", {
				method: "POST",
				body: JSON.stringify({
					action: "reschedule",
					email,
					oldStartTime,
					newStartTime,
					newEndTime,
				}),
			});

			if (!response.ok) {
				const error = await response.json();
				throw new Error(error.message || "Failed to reschedule appointment");
			}

			return response.json();
		},
		onSuccess: () => {
			toast.success("Appointment rescheduled successfully!");
			setRescheduleOpen(false);
			router.push(`/`);
			if (dateParam) {
				queryClient.invalidateQueries({
					queryKey: ["availability", dateParam],
				});
			}
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});

	return (
		<DialogContent className="sm:max-w-[425px]">
			<DialogHeader className="items-center text-center">
				<div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30">
					<svg
						className="h-8 w-8 text-black"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24"
						aria-hidden="true"
					>
						<path
							strokeLinecap="round"
							strokeLinejoin="round"
							strokeWidth={2}
							d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
						/>
					</svg>
				</div>
				<DialogTitle className="text-2xl font-bold">
					Confirm Reschedule
				</DialogTitle>
				<DialogDescription className="text-center">
					Are you sure you want to reschedule this meeting to{" "}
					<span className="font-bold text-black">
						{startTime.toLocaleString(undefined, {
							dateStyle: "long",
							timeStyle: "short",
						})}
					</span>
					?
				</DialogDescription>
			</DialogHeader>
			<DialogFooter className="flex justify-center mt-6 gap-4">
				<Button 
					disabled={isRescheduling}
					onClick={() => rescheduleSession({ 
						email: email || "", 
						oldStartTime, 
						newStartTime, 
						newEndTime
					})}
				>
					{isRescheduling ? "Rescheduling..." : "Reschedule Meeting"}
				</Button>
				<Button variant="destructive" onClick={() => setRescheduleOpen(false)}>
					Close
				</Button>
			</DialogFooter>
		</DialogContent>
	);
}


export function RightPanel({
	date,
	timeZone,
	weeksInMonth,
	handleChangeAvailableTime,
}: {
	date: DateValue;
	timeZone: string;
	weeksInMonth: number;
	handleChangeAvailableTime: (time: string) => void;
}) {
	const { locale } = useLocale();
	const [rescheduleOpen, setRescheduleOpen] = useState(false);
	const pathname = usePathname();
	const isManage = pathname.includes("manage");
	const jsDate = (date as unknown as CalendarDate).toDate(timeZone);
	const isWeekend = jsDate.getDay() === 0 || jsDate.getDay() === 6;
	const isBlocked = BLOCKED_DATES.includes((date as unknown as CalendarDate).toString());
	const isUnavailable = isWeekend || isBlocked;

	const {
		data: busySlots,
		isLoading,
		isError,
	} = useQuery({
		queryKey: ["availability", (date as unknown as CalendarDate).toString(), timeZone],
		queryFn: async () => {
			const res = await fetch(
				`/api/availability?date=${(date as unknown as CalendarDate).toString()}`,
			);
			if (!res.ok) throw new Error("Failed to fetch availability");
			return res.json();
		},
		staleTime: 1000 * 60 * 5,
		enabled: !isUnavailable
	});

	const [dayNumber, dayName] = date
		.toDate(timeZone)
		.toLocaleDateString(locale, {
			weekday: "short",
			day: "numeric",
		})
		.split(" ");


	const isSlotBusy = (time24: string) => {
		if (!busySlots) return false;
	
		// Construct an ISO string for UTC: "2026-04-20T14:00:00Z"
		const dateStr = (date as unknown as CalendarDate).toString(); // YYYY-MM-DD
		const slotIso = `${dateStr}T${time24}:00Z`; 
		const slotTime = new Date(slotIso).getTime();
		
		const slotEndTime = slotTime + EVENT_DURATION * 60 * 1000;
		const bufferMs = EVENT_BUFFER * 60 * 1000;
	
		return busySlots.some((busy: { start: string; end: string }) => {
			const busyStart = new Date(busy.start).getTime();
			const busyEnd = new Date(busy.end).getTime();
	
			// Overlap logic: standard booking math
			return slotTime < busyEnd + bufferMs && busyStart - bufferMs < slotEndTime;
		});
	};

	const slots = availableTimes((date as unknown as CalendarDate).toString(), timeZone);



	return (
		<>
			<Tabs
				defaultValue="12"
				className="flex flex-col gap-4 w-full md:w-[280px] md:border-l md:pl-6 border-t pt-6 md:border-t-0 md:pt-0"
			>
				<div className="flex justify-between items-center">
					<p
						aria-hidden
						className="flex-1 align-center font-bold text-md text-gray-12"
					>
						{dayName} <span className="text-gray-11">{dayNumber}</span>
					</p>
					<TabsList className="grid w-fit grid-cols-2">
						<TabsTrigger value="12">12h</TabsTrigger>
						<TabsTrigger value="24">24h</TabsTrigger>
					</TabsList>
				</div>
				{(isUnavailable) ? (
					<p className="text-sm text-black">No available times for {isWeekend ? 'weekends' : 'this date'}</p>
				) : ["12", "24"].map((time) => (
					<TabsContent key={time} value={time}>
						<ScrollArea
							type="always"
							className="w-full"
							style={{
								height: weeksInMonth > 5 ? "380px" : "320px",
							}}
						>
							<div className="grid grid-cols-2 md:grid-cols-1 gap-2 pr-3">
								{isLoading ? (
									Array.from({ length: 8 }).map((_, i) => (
										<Skeleton key={i} className="h-10 w-full" />
									))
								) : isError ? (
									<p className="text-sm text-red-500">Error loading slots</p>
								) : (
									slots?.map((slot) => {
										const timeValue = slot.value;
										const isBusy = isSlotBusy(timeValue);

										if (isBusy) return null;

										return (
											<Button
												key={timeValue}
												variant="outline"
												onClick={() => {
													handleChangeAvailableTime(timeValue);
													if (isManage) {
														setTimeout(() => setRescheduleOpen(true), 500);
													}
												}}
											>
												{timeValue}
											</Button>
										);
									})
								)}
							</div>
						</ScrollArea>
					</TabsContent>
				))}
			</Tabs>
			<Dialog open={rescheduleOpen} onOpenChange={setRescheduleOpen}>
				{rescheduleOpen && <RescheduleContent setRescheduleOpen={setRescheduleOpen} />}
			</Dialog>
		</>
	);
}
