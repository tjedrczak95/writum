interface FileCardProps {
  title: string;
  type: string;
  addedBy: string;
  imageUrl: string;
}

const FileCard = ({ title, type, addedBy, imageUrl }: FileCardProps) => (
  <div className="flex gap-4 items-start px-3 py-2.5 mt-2 rounded-xl border border-fuchsia-900 border-solid bg-neutral-700">
    <img
      src={imageUrl}
      alt=""
      className="shrink-0 rounded-xl aspect-square w-[49px]"
    />
    <div className="flex flex-col">
      <div className="flex gap-5 justify-between text-xs text-white whitespace-nowrap">
        <div>{title}</div>
        <img
          src="https://cdn.builder.io/api/v1/image/assets/TEMP/a91e96d1943ce889a6b41262fe44472cbcd5807aee500a7120cbc0f2a812d25f?apiKey=964985196df6459492ace022ab7dffbe&"
          alt=""
          className="shrink-0 aspect-square w-[15px]"
        />
      </div>
      <div className="mt-2.5 text-xs text-fuchsia-500">
        {type} Dodał: <span className="text-fuchsia-500">{addedBy}</span>
      </div>
    </div>
  </div>
);

export default FileCard;
