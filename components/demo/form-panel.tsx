"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, UserPlus, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { PhoneInput } from "../phone-input";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { EVENT_DURATION } from "@/lib/config";

type Guest = {
	email: string;
};

export function FormPanel() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const queryClient = useQueryClient();

	// Get date and time from URL (Passed from the Calendar step)
	const dateParam = searchParams.get("date");
	const timeParam = searchParams.get("slot");

	const [guests, setGuests] = useState<Guest[]>([]);
	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [phone, setPhone] = useState("");
	const [notes, setNotes] = useState("");

	const addGuest = () => setGuests([...guests, { email: "" }]);
	const removeGuest = (index: number) =>
		setGuests(guests.filter((_, i) => i !== index));
	const handleGuestChange = (index: number, email: string) => {
		setGuests(guests.map((guest, i) => (i === index ? { email } : guest)));
	};

	const { mutate: bookSession, isPending: isSubmitting } = useMutation({
		mutationFn: async (payload: any) => {
			const response = await fetch("/api/booking", {
				method: "POST",
				body: JSON.stringify(payload),
			});

			if (!response.ok) {
				const error = await response.json();
				throw new Error(error.message || "Failed to book appointment");
			}

			return response.json();
		},
		onSuccess: (data) => {
			toast.success("Appointment booked successfully!");
			
			// Invalidate the availability for this specific date
			if (dateParam) {
				queryClient.invalidateQueries({
					queryKey: ["availability", dateParam],
				});
			}

			router.push(`/success?email=${encodeURIComponent(email)}&link=${encodeURIComponent(data.meetLink)}`);
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!dateParam || !timeParam) {
			toast.error("Missing date or time selection.");
			return;
		}

		// Calculate start and end time using EVENT_DURATION
		const startTime = new Date(timeParam);
		const endTime = new Date(startTime.getTime() + EVENT_DURATION * 60000);

		const payload = {
			action: "book",
			name,
			email,
			phone,
			notes,
			guests: guests.map((g) => g.email).filter((e) => e !== ""),
			startTime: startTime.toISOString(),
			endTime: endTime.toISOString(),
			origin: window.location.origin,
		};

		bookSession(payload);
	};

	return (
		<form onSubmit={handleSubmit} className="flex flex-col gap-5 w-full lg:w-[360px]">
			<div className="flex flex-col space-y-1.5">
				<Label htmlFor="name">Your name *</Label>
				<Input
					id="name"
					required
					value={name}
					onChange={(e) => setName(e.target.value)}
					placeholder="Damián Ricobelli"
				/>
			</div>
			<div className="flex flex-col space-y-1.5">
				<Label htmlFor="email">Email address *</Label>
				<Input
					id="email"
					type="email"
					required
					value={email}
					onChange={(e) => setEmail(e.target.value)}
					placeholder="dricobelli@gmail.com"
				/>
			</div>
			<div className="flex flex-col space-y-1.5">
				<Label htmlFor="phone">Phone number *</Label>
				<PhoneInput
					id="phone"
					value={phone}
					onChange={(e) => setPhone(e.target.value)}
				/>
			</div>
			<div className="flex flex-col space-y-1.5">
				<Label htmlFor="notes">Additional notes</Label>
				<Textarea
					id="notes"
					value={notes}
					onChange={(e) => setNotes(e.target.value)}
					placeholder="Please share anything that will help prepare for our meeting"
				/>
			</div>

			{guests.length > 0 && (
				<div className="flex flex-col gap-3">
					<Label>Add guests</Label>
					{guests.map((guest, index) => (
						<div key={index} className="flex items-center space-x-2 relative">
							<Input
								type="email"
								placeholder="Email"
								required
								value={guest.email}
								onChange={(e) => handleGuestChange(index, e.target.value)}
							/>
							<Tooltip>
								<TooltipTrigger asChild>
									<X
										className="cursor-pointer absolute right-2 top-1/2 -translate-y-1/2 size-4 text-gray-500 hover:text-red-500"
										onClick={() => removeGuest(index)}
									/>
								</TooltipTrigger>
								<TooltipContent>Remove email</TooltipContent>
							</Tooltip>
						</div>
					))}
				</div>
			)}

			<Button
				type="button"
				variant="ghost"
				onClick={addGuest}
				className="w-fit"
			>
				<UserPlus className="mr-2 size-4" />
				Add guests
			</Button>

			<div className="flex justify-end gap-2 mt-4">
				<Button
					type="button"
					variant="ghost"
					onClick={() => router.back()}
				>
					Back
				</Button>
				<Button type="submit" disabled={isSubmitting}>
					{isSubmitting ? (
						<>
							<Loader2 className="mr-2 h-4 w-4 animate-spin" /> Booking...
						</>
					) : (
						"Confirm Booking"
					)}
				</Button>
			</div>
		</form>
	);
}
