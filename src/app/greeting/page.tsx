"use client";
import React from 'react'
import axios from "next@js/lib/axios";
import { resolveTenant } from "next@js/utils/resolveTenant";
import { useState, useEffect } from "react";
import Observer from "next@js/app/component/observer/observer-up";

const resolveSubDomain = (data: any) => resolveTenant({
    tenantId: data?.invitationTenant || data?.event?.[0]?.user?.domain || data?.allEvents?.[0]?.user?.domain,
    host: typeof window === "undefined" ? null : window.location.host,
    development: process.env.NODE_ENV === "development",
    developmentTenantId: process.env.NEXT_PUBLIC_TENANT_ID,
}) || undefined;

export default function Greeting({data}:any) {
    // Preview memakai state browser; ucapan tidak dikirim ke backend.
    const isPreview = Boolean(data?.isPreview);
    const [greetings, setGreetings] = useState<any>([]);
    const [nameGuest, setNameGuest] = useState("");
    const [greetingWord, setGreetingWord] = useState("");
    const [presence, setpresence] = useState("");
    const [loading, setLoading] = useState(false);
    const [formError, setFormError] = useState("");
    const [subDomain, setSubDomain] = useState<string | undefined>(() => resolveSubDomain(data));

    useEffect(() => {
    setSubDomain(resolveSubDomain(data));
    }, [data]);

    const fetchInvitationData = async () => {
    if (isPreview || !subDomain) return;
    try {
    const res = await axios.get(`/api/getmessages/${encodeURIComponent(subDomain)}`);
    setGreetings(res.data.greetings ?? []);
    } catch (error) {
    console.log(error);
    }
    };

    useEffect(() => {
    fetchInvitationData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [subDomain, isPreview]);

    // Poll pesan setiap 5 detik hanya ketika dokumen terlihat.
    useEffect(() => {
    if (isPreview || !subDomain) return;
    const interval = setInterval(() => {
        if (document.visibilityState === "visible") {
        fetchInvitationData();
        }
    }, 5000);

    return () => {
        clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [subDomain, isPreview]);

    const showFormError = (message: string) => {
    setFormError(message);
    window.setTimeout(() => setFormError(""), 3000);
    };

    const sendGreeting = async (e: any) => {
    e.preventDefault();
    if (!nameGuest?.trim()) {
        showFormError("Tolong Isi Nama");
        return;
    }
    if (!greetingWord?.trim()) {
        showFormError("Tolong Isi Ucapan & Doa");
        return;
    }
    if (!presence) {
        showFormError("Tolong Pilih Konfirmasi Kehadiran");
        return;
    }

    if (isPreview) {
    setGreetings((prev: any[]) => [
        { greeting_word: greetingWord, name_guest: nameGuest, presence },
        ...prev,
    ]);
    setNameGuest("");
    setGreetingWord("");
    setpresence("");
    return;
    }

    if (!subDomain) return;
    setLoading(true);
    try {
    await axios.post(`/api/sendgreeting/${encodeURIComponent(subDomain)}`, {
        name_guest: nameGuest,
        greeting_word: greetingWord,
        presence: presence,
    });
    setNameGuest("");
    setGreetingWord("");
    setpresence("");
    // Muat ulang daftar ucapan; backend mengembalikan redirect, bukan record JSON.
    await fetchInvitationData();
    } catch (error) {
    console.log(error);
    // Input dipertahankan agar tamu tidak mengetik ulang saat gagal.
    showFormError("Ucapan belum terkirim. Silakan coba lagi.");
    } finally {
    setLoading(false);
    }
    };

    const contentFont = {
        fontFamily: `${data?.fontContent ? data?.fontContent?.font_content : "Quicksand"}`,
    };

    return (
            <section className='px-5 sm:mx-12 lg:px-5' id='greeting'>
                <Observer>
        <section
            className="bg-[#051E31] z-50 w-full rounded-3xl shadow-slate-200 shadow-md relative mt-12 text-white">
            <div className="w-full flex flex-wrap mx-auto py-12">
                <div className="text-center mb-5 w-full px-4 font-amiri text-4xl">RSVP
                </div>

                <div
                    className="text-center text-sm mb-5 mx-6"
                    style={contentFont}
                >
                    Please kindly help us prepare everything better by confirming your attendance to our wedding event with the following RSVP form:
                </div>
                <div className="mb-5 w-full">
                    <div className="p-5">

                        <div className=" pb-3">
                            <div className="text-sm mb-2" style={contentFont}>Nama*</div>
                            <textarea
                                className="w-full rounded-xl border border-white py-1 px-4 text-xs font-romantic text-black"
                                value={nameGuest} onChange={(e)=> setNameGuest(e.target.value)}>
                            </textarea>
                    </div>
                        <div className=" pb-3">
                            <div className="text-sm mb-2" style={contentFont}>Konfirmasi Kehadiran*</div>
                            <div className="Frame40 justify-start items-start gap-[22px] inline-flex" style={contentFont}>
                                <div className="Frame38 justify-start items-center gap-2 flex ">
                                    <label className="CheckboxBase w-5 h-5 relative">
                                        <input value="1" checked={presence=="1" } onChange={(e)=>
                                        setpresence(e.target.value)}
                                        className="w-5 h-5 left-0 top-0 absolute"
                                        type="radio"
                                        name="radio"
                                        id="radio-two"
                                        />
                                    </label>
                                    <div className="Hadir  text-[14px] font-normal leading-normal">
                                        Hadir
                                    </div>
                                </div>
                                <div className="Frame39 justify-start items-center gap-2 flex">
                                    <label className="CheckboxBase w-5 h-5 relative">
                                        <input value="2" checked={presence=="2" } onChange={(e)=>
                                        setpresence(e.target.value)}
                                        className="w-5 h-5 left-0 top-0 absolute"
                                        type="radio"
                                        name="radio"
                                        id="radio-three"
                                        />
                                    </label>
                                    <div className="Tidak  text-[14px] font-normal leading-normal">
                                        Tidak Hadir
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className=" pb-3">
                            <div className="text-sm mb-2" style={contentFont}>Ucapan & Doa untuk Mempelai*
                            </div>
                            <textarea className="w-full rounded-xl border border-white p-5 text-xs font-romantic text-black"
                                value={greetingWord} onChange={(e)=> setGreetingWord(e.target.value)}>
                            </textarea>
                    </div>
                    {formError && (
                        <div className="mb-3 text-white rounded-lg text-lg bg-red-500 text-center">{formError}</div>)}
                        <button
                            className="MobileButton self-stretch h-12 bg-[#183A51] rounded-lg justify-center items-center gap-4 inline-flex w-full"
                            onClick={sendGreeting}
                            disabled={loading}>
                            <div className={`Text text-white text-sm font-normal leading-normal ${loading
                                && "cursor-not-allowed" }`}>
                                {loading ? "Mengirim..." : "Kirim"}
                            </div>
                        </button>
                    </div>
                </div>
            </div>
            <div id="kolom-2" className="w-full overflow-y-auto h-52 p-5 mb-7">
                {greetings?.length > 0 ? (
                greetings.map((res: any, index: any) => (
                <div key={index} className=" gap-2 w-full h-fit px-3 p-5 shadow-slate-200 shadow-md mb-5 rounded-xl">
                    <div className="text-white font-romantic text-base">
                        {res?.greeting_word}
                    </div>
                    <div className="text-white font-romantic text-base font-semibold">
                        {res.name_guest}
                    </div>
                    <div className="text-white text-base font-romantic">
                        {res.presence == 1 ? "Hadir" : "Tidak Hadir"}
                    </div>
                    <div className="Line2 w-full border-t border-white"></div>
                </div>
                ))
                ) : (
                <div className=" gap-2 w-full h-fit px-3 p-5 shadow-slate-200 shadow-md mb-5 rounded-xl">
                    <div className="text-white font-romantic text-base">
                        Belum ada ucapan. Jadilah yang pertama mengirimkan doa dan ucapan.
                    </div>
                    <div className="text-white font-romantic text-base font-semibold">
                        Nama Tamu
                    </div>
                    <div className="text-white text-base font-romantic">
                        Kehadiran
                    </div>
                    <div className="Line2 w-full border-t border-white"></div>
                </div>
                )}
            </div>
        </section>
                </Observer>
            </section>
    )
    }
