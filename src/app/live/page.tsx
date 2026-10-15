"use client";
import { useEffect, useState } from "react";
import Observer4 from "next@js/app/component/observer/observer-zoomIn";

export default function Live({data}:any) {
    const [liveStream, setLiveStream] = useState<any>([]);
    const [caption4, setcaption4] = useState("");
    const [defaultcaption4, setdefaultcaption4] = useState("");
  
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLiveStream(data?.liveStream ?? []);
                data?.captions?.forEach((res: any) => {
                  if (res.category_type == 4) {
                    setcaption4(res.description);
                  }
                });
                data?.defaultCaption?.forEach((res: any) => {
                  if (res.category_type == 4 && res.is_default == 1) {
                    setdefaultcaption4(res.description);
                  } 
                });
          } catch (error) {
              console.error('Error fetching data:', error);
            
          }
        };
    
        fetchData();
    }, [data]);
    
  return (
    <section>
         {liveStream && liveStream.length > 0 ? (
            <Observer4>
          <div className="bg-[#9B899A00] p-5 flex flex-wrap justify-center z-20 relative">
            <div className="bg-[#FFFFFF91] p-5 my-5 w-full rounded-3xl">
                <div className="p-2 flex flex-wrap w-full justify-center">
                    <div className="mb-5 text-center mt-2 text-black text-4xl" style={{ fontFamily: `${data?.fontTitle ? data?.fontTitle?.font_title : "Saignh"}` }}>
                        Live Streaming
                    </div>
                    {(caption4 || defaultcaption4) ? (
                    <div className="mb-5 w-full flex items-center">
                    <div className="text-base text-center text-black" style={{ fontFamily: `${data?.fontContent ? data?.fontContent?.font_content : "Quicksand"}` }}>
                    <p>{caption4 || defaultcaption4}</p>
                    </div>
                    </div>
                    ) : null}
                    <div className="flex gap-4 flex-wrap justify-center">
                    {liveStream?.map((res: any, index: any) => (
            <a
                key={index}
                href={res?.url}
                target="_blank"
                rel="noreferrer"
                className="MobileButton self-stretch bg-black rounded-sm justify-center items-center gap-4 inline-flex text-white text-xs py-2 px-5 font-sans hover:bg-[#051E31]"
            >
                <span>
               Live {res?.platform || "Streaming"}
               <i className="fas fa-arrow-right-long ml-2"></i>
                </span>
            </a>
                    ))}
            </div>
                </div>
            </div>
        </div>
        </Observer4>
        ) : null}
    </section>
  )
}
