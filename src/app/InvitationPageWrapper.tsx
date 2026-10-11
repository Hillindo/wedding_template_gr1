"use client";

import { useState, useEffect } from "react";
import Front from "./front/page";
import Section1 from "./section1/page";
import Section2 from "./section2/page";
import Couple from "./couple/page";
import Date from "./date/page";
import Event from "./event/page";
import Greeting from "./greeting/page";
import Gift from "./gift/page";
import BrideGift from "./gift/bridegift";
import Love from "./love/page";
import Live from "./live/page";
import Gallery from "./gallery/page";
import End from "./end/page";
import Footer from "./footer/page";
import LoadingScreen from "./component/loading/page";
import BackgroundMusic from "./component/music/page";
import Navbar from "./component/navbar/page";

interface InvitationPageWrapperProps {
  data?: any;
  guestName?: string | null;
}

export default function InvitationPageWrapper({
  data,
  guestName,
}: InvitationPageWrapperProps) {
  const [showSection1Modal, setShowSection1Modal] = useState(true);
  const [localGuestName, setLocalGuestName] = useState(guestName || "");
  const [isItemNotPaid, setIsItemNotPaid] = useState(false);
  const [music, setMusic] = useState("");
  const [section1Visible, setSection1Visible] = useState(true);
  const [imageLoaded, setImageLoaded] = useState("flex");
  const [allImagesLoaded, setAllImagesLoaded] = useState(false);

  const handleOpenNextSections = () => {
    setSection1Visible(false);
    setTimeout(() => {
      setImageLoaded("hidden");
    }, 2000);
  };

  useEffect(() => {
    const queryGuestName = new URLSearchParams(window.location.search).get("to");
    const resolvedGuest = queryGuestName || guestName || "";
    setLocalGuestName(resolvedGuest ? resolvedGuest.split("#")[0] : "");
  }, [guestName]);

  useEffect(() => {
    if (data) {
      setMusic(data?.music?.path_music ?? data?.music?.embed_link ?? "");
      setIsItemNotPaid(
        Array.isArray(data?.isItemNotPaid) && data.isItemNotPaid.length > 0,
      );
    }
  }, [data]);

  useEffect(() => {
    const images = Array.from(document.images);
    const unloadedImages = images.filter((img) => !img.complete);

    if (unloadedImages.length > 0) {
      Promise.all(
        unloadedImages.map((img) => {
          return new Promise((resolve) => {
            img.onload = img.onerror = resolve;
          });
        }),
      ).then(() => {
        // After all images are loaded, set a 2-second timeout
        setTimeout(() => {
          setAllImagesLoaded(true); // This will hide the loading screen
        }, 2000);
      });
    } else {
      // If there are no unloaded images, set the timeout immediately
      setTimeout(() => {
        setAllImagesLoaded(true);
      }, 2000);
    }
  }, [data]);

  return (
    <div>
      {!allImagesLoaded ? (
        <LoadingScreen />
      ) : (
        <>
          {isItemNotPaid && (
            <div className="w-full h-screen bg-[#000000d7] z-[9999] fixed flex items-center justify-center text-white text-2xl text-center font-dm-serif-text leading-loose">
              Tambahan Item Belum Dikonfirmasi <br />
              Silahkan Lakukan Pembayaran
            </div>
          )}
          <div className="mx-auto lg:max-w-md overflow-hidden relative scroll-smooth">
            {section1Visible ? (
              <Front
                data={data}
                guestName={localGuestName}
                onOpenNextSections={handleOpenNextSections}
              />
            ) : (
              <>
                <Section1 data={data} />
                <Section2 data={data} />
                <Couple data={data} />
                <Date data={data} />
                <Event data={data} />
                <section className="bg-white py-[10%] relative w-full z-40">
                  <div
                    className="bg-[#A5131300] mix-blend-multiply top-0 bg-center h-full w-full absolute"
                    style={{ backgroundImage: `url('/img/bg-14.png')` }}
                  ></div>
                  <Greeting data={data} />
                  <Gift data={data} />
                  <BrideGift data={data} />
                </section>
                <Love data={data} />
                <Gallery data={data} />
                <section className="bg-white py-[10%] relative w-full">
                  <div
                    className="bg-[#A5131300] mix-blend-multiply top-0 bg-bottom bg-cover h-full w-full absolute"
                    style={{ backgroundImage: `url('/img/bg-16.png')` }}
                  ></div>
                  <Live data={data} />
                  <End data={data} />
                </section>
                <Footer />
                <Navbar />
                <BackgroundMusic src={music ? music : "/testMusic.mp3"} />
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
