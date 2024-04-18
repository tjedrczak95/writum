interface InfoModalPageProps {
  type: 'project' | 'competition';
}

const InfoModalPage = ({ type }: InfoModalPageProps) => {
  return (
    <form className="flex flex-col text-md gap-5">
        <h1 className="text-white text-xl font-bold mb-12 my-auto h-[52px] items-center flex">Informacje ogólne</h1>
      <h2 className="text-white max-md:max-w-full">
        Nazwa {type === 'project' ? 'projektu' : 'konkursu'}
      </h2>
      <input
        value="Dotacje HoReCa 2024"
        className="flex justify-center items-start p-2 text-md text-white rounded-xl bg-neutral-700 w-fit border-none"
      />
      <h2 className="text-white max-md:max-w-full">Dla kogo</h2>
      <input
        value="Gastronomia"
        className="flex justify-center items-start p-2 text-md text-white rounded-xl bg-neutral-700 w-fit border-none"
      />
      <h3 className="mt-7 text-white max-md:max-w-full">Ikona</h3>
      <div className="flex gap-5 justify-between mt-6 max-w-full text-xl text-fuchsia-500 whitespace-nowrap w-[465px] max-md:flex-wrap">
        <img
          src="https://cdn.builder.io/api/v1/image/assets/TEMP/ffb188e5865a59d722d1be9bc94a3de038c070aa6029b964ebdd34eb43965243?apiKey=964985196df6459492ace022ab7dffbe&"
          alt="Course icon"
        />
        <button className="my-auto underline">Edytuj</button>
      </div>
    </form>
  );
};
export default InfoModalPage;
