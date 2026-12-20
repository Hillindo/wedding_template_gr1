"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Observer from "next@js/app/component/observer/observer-up";
import Observer2 from "next@js/app/component/observer/observer-moveLeft";
import Observer3 from "next@js/app/component/observer/observer-moveRight";
import Observer4 from "next@js/app/component/observer/observer-zoomIn";

export default function Couple({data}:any) {
const [socmedLeft, setSocmedLeft] = useState<any>([]);
    const [socmedRight, setSocmedRight] = useState<any>([]);
        const [defaultCaption2, setdefaultCaption2] = useState("");
        const [caption2, setCaption2] = useState("");
        useEffect(() => {
        const fetchData = async () => {
        try {
        data?.captions?.map((res: any, index: any) => {
        if (res.category_type == 2) {
        setCaption2(res.description);
        }
        });
        data?.defaultCaption?.map((res: any) => {
        if (res.category_type == 2 && res.is_default == 1) {
        setdefaultCaption2(res.description);}});
        const socmedLeft = (data?.socmed ?? []).filter((res:any) => res.position == 'left')
        setSocmedLeft(socmedLeft ? socmedLeft[0] : [])
        const socmedRight = (data?.socmed ?? []).filter((res:any) => res.position == 'right')
        setSocmedRight(socmedRight ? socmedRight[0] : [])

        } catch (error) {
        console.log(error);
        }
        };
        fetchData();
        }, [data]);

        const leftClassNames = socmedLeft?.platform === 'Instagram' ? 'fa-instagram' : socmedLeft?.platform ===
        'Facebook' ? 'fa-facebook' : 'fa-twitter';
        const rightClassNames = socmedRight?.platform === 'Instagram' ? 'fa-instagram' : socmedRight?.platform ===
        'Facebook' ? 'fa-facebook' : 'fa-twitter';
        const left = data?.brideGroomLeft?.[0];
        const right = data?.brideGroomRight?.[0];
        const coupleCaption = caption2 || defaultCaption2;

        if (!left && !right) return null;

        const leftName = left ? (left.name_male ? left.name_male : left.name_female) : "";
        const leftImage = left ? (left.image_male ? left.image_male : left.image_female) : "";
        const leftGender = left ? (left.name_male ? "Putra" : "Putri") : "";
        const leftFather = left ? (left.father_male ? left.father_male : left.father_female) : "";
        const leftMother = left ? (left.mother_male ? left.mother_male : left.mother_female) : "";
        const rightName = right ? (right.name_male ? right.name_male : right.name_female) : "";
        const rightImage = right ? (right.image_male ? right.image_male : right.image_female) : "";
        const rightGender = right ? (right.name_male ? "Putra" : "Putri") : "";
        const rightFather = right ? (right.father_male ? right.father_male : right.father_female) : "";
        const rightMother = right ? (right.mother_male ? right.mother_male : right.mother_female) : "";

        const leftDescription = (left?.description_female || left?.description_male || "").trim();
        const rightDescription = (right?.description_male || right?.description_female || "").trim();

        return (
        <>
            <div className=" h-fit bg-cover text-white bg-center py-8 px-5" id="couple"
                style={{ backgroundImage:'url(/img/bg-14.png)' }}>
                <div className="w-full h-full bg-[#FDFDFDAD] text-center font-quicksand py-8 px-5 ">
                    <Observer3>
                        <h1 className="font-amiri text-4xl text-[#051E31] capitalize pb-12">
                            Pengantin
                        </h1>
                    </Observer3>
                    {coupleCaption ? (
                    <div className="text-center text-xl mb-5 text-black w-full" style={{ fontFamily: `${data?.fontContent ? data?.fontContent?.font_content : "Quicksand"}` }}>
                        <div className=" mx-5">
                            <Observer>
                                <p>
                                    {coupleCaption}
                                </p>
                            </Observer>
                        </div>
                    </div>
                    ) : null}
                    {left ? (
                    <>
                    {leftImage ? (
                    <Observer4>
                        <div className=" mb-5 w-full relative flex justify-center">
                            <img src={`${leftImage}`}
                                className="border-solid border-2 border-white rounded-[1000px] w-[70%] sm:w-1/2 md:w-1/2 lg:w-[70%] bg-white h-[300px] min-[400px]:h-[400px] sm:h-[400px] md:h-[500px] lg:h-[400px] object-cover"
                                alt="" />
                        </div>
                    </Observer4>
                    ) : null}
                    <Observer4>
                        <div className="mb-5 w-full ">
                            <div className="flex items-center justify-center flex-col flex-nowrap w-full">
                                {leftName ? (
                                <h3 className="text-black mb-1 text-center text-3xl font-amiri">
                                    {leftName}
                                </h3>
                                ) : null}
                                {(leftDescription || leftFather || leftMother) ? (
                                <div
                                    className="text-black text-center text-lg"
                                    style={{ fontFamily: `${data?.fontContent ? data?.fontContent?.font_content : "Quicksand"}` }}
                                >
                                    {leftDescription ? leftDescription : (
                                    <>
                                        {leftGender}{(leftFather || leftMother) ? " dari " : ""}
                                        {leftFather ? `Bapak ${leftFather}` : ""}
                                        {leftFather && leftMother ? <br /> : " "}
                                        {leftMother ? `${leftFather ? "dan " : ""}Ibu ${leftMother}` : ""}
                                    </>
                                    )}
                                </div>
                                ) : null}
                                {(socmedLeft?.url || socmedLeft?.username) ? (
                                <div className="my-6 ">
                                    <a href={socmedLeft?.url}
                                        className=" bg-transparent hover:bg-white rounded-full p-4 text-black"
                                        target="_blank">
                                        <span>
                                            <i className={`fa-brands ${leftClassNames} mr-2`}>
                                            </i>
                                            {socmedLeft?.username}
                                        </span>
                                    </a>
                                </div>
                                ) : null}
                            </div>
                        </div>
                    </Observer4>
                    </>
                    ) : null}
                    {right ? (
                    <>
                    {rightImage ? (
                    <Observer4>
                        <div className=" mb-5 w-full relative flex justify-center">
                            <img src={`${rightImage}`}
                                className="border-solid border-2 bg-white border-white rounded-[1000px] w-[70%] sm:w-1/2 md:w-1/2 lg:w-[70%] h-[300px] min-[400px]:h-[400px] sm:h-[400px] md:h-[500px] lg:h-[400px] object-cover"
                                alt="" />
                        </div>
                    </Observer4>
                    ) : null}
                    <Observer4>
                        <div className="mb-5 w-full ">
                            <div className="flex items-center justify-center flex-col flex-nowrap w-full">
                                {rightName ? (
                                <h3 className="mb-1 text-center text-3xl text-black font-amiri">
                                    {rightName}
                                </h3>
                                ) : null}
                                {(rightDescription || rightFather || rightMother) ? (
                                <div
                                    className="text-center text-black text-lg"
                                    style={{ fontFamily: `${data?.fontContent ? data?.fontContent?.font_content : "Quicksand"}` }}
                                >
                                    {rightDescription ? rightDescription : (
                                    <>
                                        {rightGender}{(rightFather || rightMother) ? " dari " : ""}
                                        {rightFather ? `Bapak ${rightFather}` : ""}
                                        {rightFather && rightMother ? <br /> : " "}
                                        {rightMother ? `${rightFather ? "dan " : ""}Ibu ${rightMother}` : ""}
                                    </>
                                    )}
                                </div>
                                ) : null}
                                {(socmedRight?.url || socmedRight?.username) ? (
                                <div className="my-6 ">
                                    <a href={socmedRight?.url}
                                        className=" bg-transparent hover:bg-white p-4 rounded-full text-black"
                                        target="_blank">

                                        <span>
                                            <i className={`fa-brands ${rightClassNames} mr-2`}></i>
                                            {socmedRight?.username}
                                        </span>
                                    </a>
                                </div>
                                ) : null}
                            </div>
                        </div>
                    </Observer4>
                    </>
                    ) : null}
                </div>
            </div>
        </>
        )
        }