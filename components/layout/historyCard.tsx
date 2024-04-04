interface HistoryCardProps {
  name: string;
  description: string;
}

const HistoryCard = ({ name, description }: HistoryCardProps) => (
  <div className="flex flex-col px-2.5 pt-2.5 pb-4 mt-2.5 w-full rounded-xl border border-fuchsia-900 border-solid bg-neutral-700">
    <div className="flex gap-5 text-xs text-white">
      <div className="flex-auto my-auto">{name}</div>
      <img
        src="https://cdn.builder.io/api/v1/image/assets/TEMP/a91e96d1943ce889a6b41262fe44472cbcd5807aee500a7120cbc0f2a812d25f?apiKey=964985196df6459492ace022ab7dffbe&"
        alt=""
        className="shrink-0 aspect-square w-[15px]"
      />
    </div>
    <div className="mt-2.5 text-xs text-neutral-400">{description}</div>
  </div>
);

export default HistoryCard;
