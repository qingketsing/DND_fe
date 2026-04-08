export function ServerRail() {
  return (
    <div
      className="flex h-full flex-col items-center gap-[14px] px-0 py-[18px]"
      style={{
        background:
          'radial-gradient(circle at top, rgba(244, 114, 182, 0.18), transparent 36%), #111318'
      }}
    >
      <div
        className="grid h-[46px] w-[46px] place-items-center rounded-[16px] text-[18px] font-bold text-white"
        style={{ background: 'linear-gradient(135deg, #ff8a5b, #f43f84)' }}
      >
        D
      </div>
      <div className="h-[46px] w-[46px] rounded-[16px] bg-white/5" />
      <div className="h-[46px] w-[46px] rounded-[16px] bg-white/5" />
      <div className="h-[46px] w-[46px] rounded-[16px] bg-white/5" />
    </div>
  )
}
