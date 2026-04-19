"use client";

import { Calendar } from "@/components/calendar";
import {
	type CalendarDate,
	getLocalTimeZone,
	getWeeksInMonth,
	parseDate,
	today,
} from "@internationalized/date";
import { BLOCKED_DATES } from "@/lib/config";
import type { DateValue } from "@react-aria/calendar";
import { useLocale } from "@react-aria/i18n";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import * as React from "react";
import { FormPanel } from "./form-panel";
import { LeftPanel } from "./left-panel";
import { RightPanel } from "./right-panel";

export function Demo() {
	const router = useRouter();
	const { locale } = useLocale();
	const queryClient = useQueryClient();
	const pathname = usePathname();
	const isManage = pathname.includes("manage");
	const prefetchTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

	const searchParams = useSearchParams();
	const dateParam = searchParams.get("date");
	const slotParam = searchParams.get("slot");
	const [timeZone, setTimeZone] = React.useState("America/New_York");

	const initialDate = React.useMemo(() => {
		if (dateParam) {
			try {
				return parseDate(dateParam);
			} catch (e) {
				return today(getLocalTimeZone());
			}
		}
		return today(getLocalTimeZone());
	}, [dateParam]);

	const [date, setDate] = React.useState<CalendarDate>(initialDate);
	const [focusedDate, setFocusedDate] = React.useState<CalendarDate | null>(
		initialDate,
	);

	const weeksInMonth = getWeeksInMonth(focusedDate as unknown as DateValue, locale);

	const handleChangeDate = (date: DateValue) => {
		setDate(date as unknown as CalendarDate);
		const url = new URL(window.location.href);
		url.searchParams.set("date", (date as unknown as CalendarDate).toString());
		router.push(url.toString());
	};

	const handlePrefetch = (date: CalendarDate) => {
		const jsDate = date.toDate(timeZone);
		const isWeekend = jsDate.getDay() === 0 || jsDate.getDay() === 6;
		const isBlocked = BLOCKED_DATES.includes(date.toString());
		if (isWeekend || isBlocked) return;

		if (prefetchTimeoutRef.current) {
			clearTimeout(prefetchTimeoutRef.current);
		}

		prefetchTimeoutRef.current = setTimeout(() => {
			queryClient.prefetchQuery({
				queryKey: ["availability", date.toString()],
				queryFn: async () => {
					const res = await fetch(`/api/availability?date=${date.toString()}`);
					if (!res.ok) throw new Error("Failed to fetch availability");
					return res.json();
				},
				staleTime: 1000 * 60 * 5,
			});
		}, 150);
	};

	const handlePrefetchEnd = () => {
		if (prefetchTimeoutRef.current) {
			clearTimeout(prefetchTimeoutRef.current);
			prefetchTimeoutRef.current = null;
		}
	};

	const handleChangeAvailableTime = (time: string) => {
		const timeValue = time.split(":").join(" ");

		const match = timeValue.match(/^(\d{1,2}) (\d{2})([ap]m)?$/i);
		if (!match) {
			console.error("Invalid time format");
			return null;
		}

		let hours = Number.parseInt(match[1]);
		const minutes = Number.parseInt(match[2]);
		const is12h = !!match[3];
		const isPM = is12h && match[3].toLowerCase() === "pm";

		if (is12h) {
			if (isPM && hours !== 12) {
				hours += 12;
			} else if (!isPM && hours === 12) {
				hours = 0;
			}
		}

		const baseDate = date.toDate(timeZone);
		const slotDate = new Date(
			baseDate.getTime() +
				hours * 60 * 60 * 1000 +
				minutes * 60 * 1000,
		);

		const url = new URL(window.location.href);
		url.searchParams.set("slot", slotDate.toISOString());
		router.push(url.toString());
	};



	const showForm = !!dateParam && !!slotParam && !isManage;

	return (
		<>
			<div className="w-full bg-gray-1 px-4 py-6 sm:px-8 rounded-md lg:max-w-max mx-auto border shadow-sm">
				<div className="flex flex-col lg:flex-row gap-6">
					<LeftPanel
						showForm={showForm}
						timeZone={timeZone}
						setTimeZone={setTimeZone}
					/>
					{!showForm ? (
						<div className="flex flex-col md:flex-row gap-6 items-center lg:items-start">
							<Calendar
								minValue={today(getLocalTimeZone())}
								defaultValue={today(getLocalTimeZone())}
								value={date}
								onChange={handleChangeDate}
								onFocusChange={(focused) => setFocusedDate(focused)}
								onHover={handlePrefetch}
								onHoverEnd={handlePrefetchEnd}
							/>
							<RightPanel
								{...{ date, timeZone, weeksInMonth, handleChangeAvailableTime }}
							/>
						</div>
					) : (
						<FormPanel />
					)}
				</div>
			</div>
		</>
	);
}