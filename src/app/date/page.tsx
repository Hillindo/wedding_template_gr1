"use client";
import { useState, useEffect } from "react";
import Observer from "next@js/app/component/observer/observer-up";
import Observer2 from "next@js/app/component/observer/observer-moveLeft";
import Observer3 from "next@js/app/component/observer/observer-moveRight";
import Observer4 from "next@js/app/component/observer/observer-zoomIn";

const cleanMapValue = (value: any): string =>
  typeof value === "string" ? value.trim() : "";

const isGoogleMapsUrl = (url: string): boolean => {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return host === "google.com" || host.endsWith(".google.com") || host === "goo.gl" || host === "maps.app.goo.gl";
  } catch {
    return false;
  }
};

const isGoogleMapsEmbedUrl = (url: string): boolean => {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    const isGoogleHost = host === "google.com" || host.endsWith(".google.com");
    return isGoogleHost && (parsed.pathname.startsWith("/maps/embed") || parsed.searchParams.get("output") === "embed");
  } catch {
    return false;
  }
};

// Ambil koordinat dari URL Google Maps biasa (hasil share/place), mis.
// ...!3d-7.1897218!4d106.6346336... atau .../@-7.1897218,106.6346336,17z
const extractMapCoordinates = (value: string): string => {
  const text = cleanMapValue(value);
  if (!text) return "";

  const patterns = [
    /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/,
    /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/,
  ];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) return `${match[1]},${match[2]}`;
  }

  try {
    const parsed = new URL(text);
    for (const key of ["q", "ll", "query", "center", "destination", "daddr", "sll"]) {
      const param = parsed.searchParams.get(key);
      const match = param?.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);
      if (match) return `${match[1]},${match[2]}`;
    }
  } catch {
    /* abaikan URL tidak valid */
  }

  return "";
};

// URL pada field "Map URL Embed" bisa saja berisi link Google Maps biasa
// (maps.app.goo.gl / google.com/maps/place) yang menolak iframe. Jika begitu,
// bentuk URL embed dari koordinat atau alamat event.
const resolveMapEmbedUrl = (eventData: any): string => {
  const rawUrl = cleanMapValue(eventData?.url);
  const rawLink = cleanMapValue(eventData?.description);

  if (rawUrl && !isGoogleMapsUrl(rawUrl)) return rawUrl;
  if (rawUrl && isGoogleMapsEmbedUrl(rawUrl)) return rawUrl;

  const coordinates =
    extractMapCoordinates(rawUrl) ||
    extractMapCoordinates(rawLink);
  const query =
    coordinates ||
    cleanMapValue(eventData?.address) ||
    cleanMapValue(eventData?.location);

  if (!query) return "";
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=16&output=embed`;
};

export default function CountdownDate({data}:any) {
    const [event, setEvent] = useState<any>([]);
    const [url, seturl] = useState<any>([]);
    const [countdown, setCountdown] = useState({
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
      });

      function parseDate(str:any) {
        const [dateparts, timeparts] = str.split(" ");
        const [year, month, day] = dateparts.split("-");
        const [hours = 0, minutes = 0, seconds = 0] = timeparts?.split(":") ?? [];
        // Treats the string as UTC, but you can remove the `Date.UTC` part and use
        // `new Date` directly to treat the string as local time
        return new Date(Date.UTC(+year, +month - 1, +day, +hours, +minutes, +seconds));
    }

      useEffect(() => {
        if (event?.length > 0) {
                const dateString = event[0]?.date;
      const d = parseDate(dateString);
          const calculateCountdown = () => {
            const targetDate = d.getTime();
            const now = new Date().getTime();
    
            const diff = Math.max(targetDate - now, 0);
            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor(
              (diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
            );
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    
            setCountdown({ days, hours, minutes, seconds });
          };
    
          const interval = setInterval(calculateCountdown, 1000);
    
          return () => {
            clearInterval(interval);
          };
        }
      }, [event]);

    useEffect(() => {
      const getData = async () => {
        try {
          setEvent(data?.event);
        } catch (error) {
          console.log(error);
        }
      };
      getData();
    }, [data]); 

  const eventData = event?.[0];
  const mapUrl = resolveMapEmbedUrl(eventData);
  const mapLink =
    cleanMapValue(eventData?.description) ||
    cleanMapValue(eventData?.url);

  if (!eventData) return null;

  return (
    <section className='py-[10%] bg-[#051E31] w-full relative' id="date">
        <div className='m-2 p-3 w-full flex flex-wrap'>
                <div className="absolute top-0 left-[-70px] ml-auto h-auto w-4/5 sm:w-1/2 lg:w-4/5">
            <Observer3>
            <img src="/img/bg-4.png" className='w-full h-auto' alt="" />
            </Observer3>
                </div>
                <div className="absolute  opacity-50 top-1/3 mr-auto right-[-70px] h-auto w-4/5 sm:w-1/2 lg:w-4/5">
            <Observer2>
            <img src="/img/bg-3.png" className='w-full h-auto' alt="" />
            </Observer2>
                </div>
            <div className='mt-8 z-[1] w-full flex flex-wrap sm:flex-nowrap lg:flex-wrap mx-auto justify-center '>
                <Observer>
                {mapUrl ? (
                <div className='w-full flex justify-center'>
                    <div className='p-3 flex justify-center bg-white rounded-3xl w-[250px] sm:w-[350px] md:w-[400px] lg:w-[300px] h-[250px] sm:h-[350px] md:h-[400px] lg:h-[300px]'>
                    <iframe
                        src={mapUrl}
                        title="Peta Lokasi Acara"
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        allowFullScreen
                        className="rounded-3xl w-full h-full"
                    ></iframe>
                    </div>
                </div>
                ) : null}
                {mapLink ? (
                <div className="w-full flex justify-center">
                <a target='_blank' rel="noopener noreferrer" href={mapLink} className='px-4 py-1 rounded-2xl bg-blue-500 hover:bg-blue-800 text-white my-3'>
                        <button>
                            Klik Map Disini
                        </button>
                </a>
                </div>
                ) : null}
                </Observer>
                <div className='w-full flex flex-nowrap flex-col items-center justify-center text-white mx-5 mt-5'>
                    <Observer>
                    <div className='mb-2 text-center'>
                        <div className=' text-4xl text-white' style={{ fontFamily: `${data?.fontTitle ? data?.fontTitle?.font_title : "Saignh"}` }}>
                            Save the Date
                        </div>
                    </div>
                    </Observer>
                    <Observer4>
                    <div className='grid sm:grid-rows-2 justify-center items-center gap-4 sm:gap-8 lg:gap-4'>
                        <div className='m-2 row-start-1 flex flex-col flex-nowrap text-center justify-center w-10 h-[60px]'>
                            <div className=' text-2xl'> {countdown.days ? countdown.days : "0"}</div>
                            <div className='text-sm font-fredericka'>Days</div>
                        </div>
                        <div className='m-2 row-start-1 flex flex-col flex-nowrap text-center justify-center w-10 h-[60px]'>
                            <div className=' text-2xl'> {countdown.hours ? countdown.hours : "0"}</div>
                            <div className='text-sm font-fredericka'>Hours</div>
                        </div>
                        <div className='m-2 row-start-1 sm:row-start-2 lg:row-start-1 flex flex-col flex-nowrap text-center justify-center w-10 h-[60px]'>
                            <div className=' text-2xl'>{countdown.minutes ? countdown.minutes : "0"}</div>
                            <div className='text-sm font-fredericka'>Minutes</div>
                        </div>
                        <div className='m-2 row-start-1 sm:row-start-2 lg:row-start-1 flex flex-col flex-nowrap text-center justify-center w-10 h-[60px]'>
                            <div className=' text-2xl'> {countdown.seconds ? countdown.seconds : "0"}</div>
                            <div className='text-sm font-fredericka'>Seconds</div>
                        </div>
                    </div>
                    </Observer4>
                </div>
            </div>
        </div>
    </section>
  )
}
