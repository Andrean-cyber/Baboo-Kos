import Image from "next/image"

export default function PopupHero() {
  return (
    // ukuran container sesuaikan dengan desain pop up kamu
    <div className="relative mx-auto h-[360px] w-[300px]">
      {/* Snow */}
      <div className="absolute right-[8%] top-[42%] w-[22%]">
        <Image
          src="/popup/snow.webp"
          alt=""
          width={120}
          height={120}
          className="popup-snow h-auto w-full"
        />
      </div>

      {/* Santa */}
      <div className="absolute bottom-0 left-1/2 w-[85%] -translate-x-1/2">
        <Image
          src="/popup/santa.webp"
          alt=""
          width={400}
          height={400}
          className="popup-santa h-auto w-full"
        />
      </div>

      {/* Title (paling atas) */}
      <div className="absolute left-1/2 top-[8%] w-[90%] -translate-x-1/2">
        <Image
          src="/popup/title.webp"
          alt="New Year Sale"
          width={400}
          height={200}
          className="popup-title h-auto w-full"
          priority
        />
      </div>
    </div>
  )
}