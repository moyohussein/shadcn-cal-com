export const getTimeZones = () => {
    // Get all IANA timezone names (e.g., "Africa/Lagos", "America/New_York")
    const zones = Intl.supportedValuesOf('timeZone');
    
    return zones.map((tz) => {
        // Calculate the current offset dynamically
        const now = new Date();
        const offsetMinutes = -now.getTimezoneOffset(); // This needs a bit of adjustment, let's use a formatter
        
        // Use Intl.DateTimeFormat to get a pretty label
        const formatter = new Intl.DateTimeFormat('en-US', {
            timeZone: tz,
            timeZoneName: 'longOffset',
        });
        
        const parts = formatter.formatToParts(now);
        const offset = parts.find((p) => p.type === 'timeZoneName')?.value || "";

        return {
            label: `${tz.replace(/_/g, " ")} (${offset})`,
            tzCode: tz,
            name: tz.replace(/_/g, " "),
            utc: offset, // e.g., "GMT+1"
        };
    });
};

export const timeZones = getTimeZones();