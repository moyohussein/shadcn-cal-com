import { fromZonedTime, toZonedTime, format } from 'date-fns-tz';
import { addMinutes } from 'date-fns';
import { WORKING_HOURS_START, WORKING_HOURS_END, SLOT_INTERVAL, OWNER_TIMEZONE } from '@/lib/config';


export const availableTimes = (dateString: string, userTimeZone: string) => {
    const slots: { display: string; value: string }[] = [];

    const businessStart = fromZonedTime(`${dateString}T${String(WORKING_HOURS_START).padStart(2, '0')}:00:00`, OWNER_TIMEZONE);
    const businessEnd = fromZonedTime(`${dateString}T${String(WORKING_HOURS_END).padStart(2, '0')}:00:00`, OWNER_TIMEZONE);

    let currentSlot = businessStart;

    while (currentSlot <= businessEnd) {
        const userTime = toZonedTime(currentSlot, userTimeZone);
        
        slots.push({
            display: format(userTime, 'h:mm a'),
            value: format(userTime, 'HH:mm'),
        });
        
        currentSlot = addMinutes(currentSlot, SLOT_INTERVAL);
    }

    return slots;
};