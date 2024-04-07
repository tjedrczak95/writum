import { BriefcaseIcon } from '@heroicons/react/solid';

interface ExampleItemProps {
  text: string;
}

const ExampleItem = ({ text }: ExampleItemProps) => (
  <div className="flex flex-1 gap-3.5 px-4 py-2 text-xs text-white bg-fuchsia-900 rounded-2xl">
    <BriefcaseIcon width={50} color="white" />
    <p>{text}</p>
  </div>
);
export default ExampleItem;
