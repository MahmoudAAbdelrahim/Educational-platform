import Image from 'next/image';
import './globals.css';
import imgHeader from '../../public/img/Header1.png';
import { VscWorkspaceTrusted } from "react-icons/vsc";
import Link from 'next/link';
import Advantages from '../Components/Advantages'
import CardCourse from '../Components/CardCourse'
import Join from '../Components/Join'
import PopularCourses from '../Components/PopularCourses'

export default function Home() {
  return (
    <>
      <div className="bg-gradient-to-l from-[#4A7050] via-[#5F8F66] to-[#7CA982] py-14 md:py-20">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-14">

            {/* Text */}
            <div className="text-white max-w-xl text-center lg:text-right">
              <span className="inline-block rounded-full bg-white/15 px-4 py-1 text-xs font-semibold mb-5">
                منصة تعليمية عربية
              </span>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold leading-tight mb-4">
                ابدأ التعلم مع CodiX Academy
              </h1>
              <p className="text-lg md:text-xl font-semibold text-white/95 mb-4">
                دورات أونلاين تبني مهاراتك لمستقبل أفضل
              </p>

              <p className="mb-8 text-sm md:text-base leading-relaxed text-white/85">
                دورات في البرمجة والتصميم والتسويق وتحليل البيانات،
                بمحتوى عربي واضح ومدرسين متخصصين، وتجربة تعلم تفاعلية
                تقدر تكملها في وقتك.
              </p>

              <Link
                href="/courses"
                className="inline-block bg-white text-[#365239] text-lg font-bold py-3 px-8 rounded-xl shadow-sm hover:bg-[#F3F8F1] transition mb-8"
              >
                ابدأ التعلم
              </Link>

              <div className="flex flex-wrap justify-center lg:justify-start gap-x-6 gap-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <VscWorkspaceTrusted size={18} className="text-white/90" />
                  <p className="text-white/90 font-medium">دورات مباشرة</p>
                </div>

                <div className="flex items-center gap-2">
                  <VscWorkspaceTrusted size={18} className="text-white/90" />
                  <p className="text-white/90 font-medium">محاضرات صوتية</p>
                </div>

                <div className="flex items-center gap-2">
                  <VscWorkspaceTrusted size={18} className="text-white/90" />
                  <p className="text-white/90 font-medium">محاضرات مسجلة</p>
                </div>
              </div>
            </div>

            {/* Image */}
            <div className="w-full lg:w-[45%]">
              <div className="rounded-3xl bg-white/10 p-3 md:p-4 backdrop-blur-sm">
                <Image
                  src={imgHeader}
                  alt="صورة المنصة التعليمية"
                  className="w-full h-auto rounded-2xl"
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <Advantages/>
      <CardCourse/>
      <Join/>
      <PopularCourses/>
    </>
  );
}