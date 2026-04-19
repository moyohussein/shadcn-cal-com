"use client";

import { useEffect, useState } from "react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { useLocale } from "@react-aria/i18n";
import { CalendarIcon, Clock4 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { timeZones } from "./time-zones";
import { EVENT_DURATION } from "@/lib/config";

export function LeftPanel({
    showForm,
    timeZone,
    setTimeZone,
}: {
    showForm: boolean | null;
    timeZone: string;
    setTimeZone: (timeZone: string) => void;
}) {
    const { locale } = useLocale();
    const searchParams = useSearchParams();
    const slotParam = searchParams.get("slot");
	const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        try {
            const detectedTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
            
            // Validate if the detected timezone exists in our defined list
            const isValid = timeZones.some((tz) => tz.tzCode === detectedTimeZone);
            
            if (isValid) {
                setTimeZone(detectedTimeZone);
            }
			setIsMounted(true);
        } catch (error) {
            console.error("Failed to detect timezone:", error);
        }
    }, [setTimeZone]);

    return (
        <div className="flex flex-col gap-4 w-full lg:w-[280px] lg:border-r lg:pr-6 border-b pb-6 lg:border-b-0 lg:pb-0">
            <div className="grid gap-1">
                <Tooltip>
                    <TooltipTrigger asChild>
                        <img
                            alt="Shadcn Cal"
                            src="/avatar.jpeg"
                            className="rounded-full border"
                            width={24}
                            height={24}
                        />
                    </TooltipTrigger>
                    <TooltipContent>Unblockd</TooltipContent>
                </Tooltip>
                <p className="text-gray-11 text-sm font-semibold">Unblockd</p>
            </div>
            
            <div className="grid gap-3">
                <p className="text-gray-12 text-lg lg:text-xl font-bold whitespace-nowrap">
                    Consult With Us
                </p>
                
                {showForm && slotParam && (
                    <div className="flex text-gray-12">
                        <CalendarIcon className="size-4 mr-2 mt-0.5" />
                        <div className="flex flex-col text-sm font-semibold">
                            <p>
                                {new Date(slotParam).toLocaleString(locale, {
                                    dateStyle: "full",
                                })}
                            </p>
                            <p>
                                {new Date(slotParam).toLocaleString(locale, {
                                    timeStyle: "short",
                                })}
                            </p>
                        </div>
                    </div>
                )}

                <div className="flex items-center text-gray-12">
                    <Clock4 className="size-4 mr-2" />
                    <p className="text-sm font-semibold">{EVENT_DURATION} mins</p>
                </div>

                <div className="flex items-center text-gray-12">
                    <img
                        alt="Cal video"
                        src="/cal-video.svg"
                        className="mr-2"
                        width={16}
                        height={16}
                    />
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <p className="text-sm font-semibold cursor-default">Google Meet</p>
                        </TooltipTrigger>
                        <TooltipContent>Google Meet</TooltipContent>
                    </Tooltip>
                </div>

                <Select 
                    disabled={!!showForm} 
                    value={timeZone} 
                    onValueChange={setTimeZone}
                >
                    <SelectTrigger className="w-[150px]">
                        <SelectValue placeholder="Select time zone">
                            {isMounted ? timeZone.replace(/_/g, " ").split("(")[0].trim() : `loading...`}
                        </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="w-fit max-h-[300px] dark:bg-gray-5">
                        {timeZones.map((tz) => (
                            <SelectItem
                                key={tz.tzCode}
                                value={tz.tzCode}
                                className="dark:focus:bg-gray-2"
                            >
                                {tz.label.replace(/_/g, " ")}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
    );
}