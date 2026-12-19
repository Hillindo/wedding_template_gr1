"use client";

import { useEffect, useRef, useState } from "react";
import ParallaxInvitation from "./component/parallax/ParallaxInvitation";
import Section2 from "./section2/page";
import Couple from "./couple/page";
import DateSection from "./date/page";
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
import styles from "./InvitationPageWrapper.module.css";

interface InvitationPageWrapperProps {
  data?: any;
  guestName?: string | null;
}

const resolveMusicSource = (data: any): string => {
  const source = data?.music?.path_music ?? data?.music?.embed_link ?? "";
  return typeof source === "string" ? source : "";
};

const getFrontImage = (data: any): string =>
  data?.frontPage?.front_page ||
  data?.backgroundImage?.background_image ||
  "/img/bg-9.png";

export default function InvitationPageWrapper({
  data,
  guestName,
}: InvitationPageWrapperProps) {
  const [localGuestName, setLocalGuestName] = useState(guestName || "");
  const [eventDate, setEventDate] = useState("");
  const [isItemNotPaid, setIsItemNotPaid] = useState(false);
  const [music, setMusic] = useState("");
  // Konten undangan (section setelah halaman pertama parallax) baru dirender
  // setelah animasi kamera "Buka Undangan" selesai.
  const [contentReady, setContentReady] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [allImagesLoaded, setAllImagesLoaded] = useState(false);
  const viewportRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const queryGuestName = new URLSearchParams(window.location.search).get("to");
    const resolvedGuest = queryGuestName || guestName || "";
    setLocalGuestName(resolvedGuest ? resolvedGuest.split("#")[0] : "");
  }, [guestName]);

  useEffect(() => {
    if (data) {
      setMusic(resolveMusicSource(data));
      setIsItemNotPaid(
        Array.isArray(data?.isItemNotPaid) && data.isItemNotPaid.length > 0,
      );
    }
  }, [data]);

  // Tanggal acara untuk teks cover pembuka (format sama dengan Front lama).
  useEffect(() => {
    try {
      const rawDate = data?.event?.[0]?.date;
      if (!rawDate) {
        setEventDate("");
        return;
      }
      const [dateparts, timeparts] = String(rawDate).split(" ");
      const [year, month, day] = dateparts.split("-");
      const [hours = 0, minutes = 0] = timeparts?.split(":") ?? [];
      const d = new Date(Date.UTC(+year, +month - 1, +day, +hours, +minutes));
      if (Number.isNaN(d.getTime())) {
        setEventDate("");
        return;
      }
      setEventDate(
        d.toLocaleDateString("id-ID", {
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
      );
    } catch (error) {
      console.error("Error parsing event date:", error);
      setEventDate("");
    }
  }, [data]);

  useEffect(() => {
    let revealed = false;
    const reveal = () => {
      if (revealed) return;
      revealed = true;
      setAllImagesLoaded(true);
    };

    const images = Array.from(document.images);
    const unloadedImages = images.filter((img) => !img.complete);
    const pending: Promise<unknown>[] = unloadedImages.map((img) => {
      return new Promise((resolve) => {
        img.onload = img.onerror = resolve;
      });
    });

    // Foto cover dimuat sebagai background CSS; ikuti pula dalam penantian.
    const coverUrl = getFrontImage(data);
    if (coverUrl) {
      pending.push(
        new Promise((resolve) => {
          const cover = new window.Image();
          cover.onload = cover.onerror = resolve;
          cover.src = coverUrl;
        }),
      );
    }

    // Aset visual pembuka parallax (hutan, bunga, sulur) ikut disiapkan agar
    // tidak muncul bergantian setelah loading selesai.
    const parallaxAssets = [
      "/parallax/Tree1.png",
      "/parallax/random1.png",
      "/parallax/pink_vine.png",
      "/parallax/purple_vine.png",
      "/parallax/flower-png-28715.png",
    ];
    parallaxAssets.forEach((assetUrl) => {
      pending.push(
        new Promise((resolve) => {
          const asset = new window.Image();
          asset.onload = asset.onerror = resolve;
          asset.src = assetUrl;
        }),
      );
    });

    if (pending.length > 0) {
      Promise.all(pending).then(() => {
        window.setTimeout(reveal, 2000);
      });
    } else {
      window.setTimeout(reveal, 2000);
    }

    // Watchdog: jangan biarkan tamu menunggu selamanya bila ada media gagal.
    const watchdog = window.setTimeout(reveal, 12000);
    return () => window.clearTimeout(watchdog);
  }, [data]);

  // Musik hanya mulai dari interaksi pengguna membuka undangan,
  // bukan autoplay saat komponen dipasang.
  const handleOpenStart = () => {
    setMusicEnabled(true);
  };

  const handleOpened = () => {
    setContentReady(true);
  };

  const bride = data?.brideGroomLeft?.[0] || {};
  const groom = data?.brideGroomRight?.[0] || {};
  const coupleNames = [
    bride.name_alias || bride.name_female || bride.name_male,
    groom.name_alias || groom.name_male || groom.name_female,
  ]
    .filter(Boolean)
    .join(" & ");
  const frontImage = getFrontImage(data);
  // Nama panggilan untuk judul halaman pertama parallax (pola sama dengan Front lama).
  const displayLeft =
    bride.name_alias || (bride.name_male || bride.name_female || "").split(" ")[0] || "";
  const displayRight =
    groom.name_alias || (groom.name_male || groom.name_female || "").split(" ")[0] || "";

  return (
    <div className={styles.pageShell}>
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

          <aside className={styles.desktopMedia} aria-label="Foto pasangan">
            <img
              src={frontImage}
              alt={coupleNames ? `Foto ${coupleNames}` : "Foto pasangan pengantin"}
              className={styles.desktopMediaImage}
            />
            <div className={styles.desktopMediaShade}></div>
            <div className={styles.desktopMediaCaption}>
              <p className="text-xs uppercase tracking-[0.35em] text-white/75 font-quicksand">
                Undangan Pernikahan
              </p>
              <p className="mt-4 font-cinzel tracking-[3.7px] text-3xl text-white drop-shadow-lg">
                {coupleNames || "Hari Bahagia Kami"}
              </p>
            </div>
          </aside>

          <main
            ref={viewportRef}
            className={`${styles.invitationViewport} ${!contentReady ? styles.coverIsOpen : ""}`}
          >
            {/* Pembuka (hutan + tombol Buka Undangan) dan halaman pertama
                parallax; foto latar memakai getFrontImage(data) yang dinamis. */}
            <ParallaxInvitation
              backgroundImage={frontImage}
              leftName={displayLeft}
              rightName={displayRight}
              eventDate={eventDate}
              guestName={localGuestName}
              onOpenStart={handleOpenStart}
              onOpened={handleOpened}
            />
            {contentReady && (
              <div className={styles.invitationContent}>
                <Section2 data={data} />
                <Couple data={data} />
                <DateSection data={data} />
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
                <Footer invitationBaseUrl={data?.invitationBaseUrl} />
                <Navbar />
                {music ? (
                  <BackgroundMusic src={music} isEnabled={musicEnabled} />
                ) : null}
              </div>
            )}
          </main>
        </>
      )}
    </div>
  );
}
