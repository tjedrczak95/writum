interface ExampleItemProps {
  imageSrc: string;
  text: string;
}

const ExampleItem = ({ imageSrc, text }: ExampleItemProps) => (
  <div className="flex flex-1 gap-3.5 px-4 py-2 text-xs text-white bg-fuchsia-900 rounded-2xl">
    <img
      src={imageSrc}
      alt=""
      className="shrink-0 my-auto aspect-square w-[31px]"
    />
    <p>{text}</p>
  </div>
);
export default ExampleItem;
