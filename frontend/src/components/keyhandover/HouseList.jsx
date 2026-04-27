import React from "react";
import Button from "../common/Button";
const HouseList = ({ text }) => {
  return (
    <>
      <div className="flex flex-wrap gap-4 justify-center  mx-auto p-6 bg-white rounded-md w-full max-w-310 shadow-sm mt-4">
        <div className="bg-blue-800 text-white w-1/8 h-10 rounded-xl flex justify-center items-center hover:bg-blue-700 cursor-pointer">
          Ground floor
        </div>
        <div className="bg-blue-400 text-white w-1/8 h-10 rounded-xl flex justify-center items-center hover:bg-blue-300 cursor-pointer">
          1st floor
        </div>
        <div className="bg-blue-400 text-white w-1/8 h-10 rounded-xl flex justify-center items-center hover:bg-blue-300 cursor-pointer">
          2nd floor
        </div>
        <div className="bg-blue-400 text-white w-1/8 h-10 rounded-xl flex justify-center items-center hover:bg-blue-300 cursor-pointer">
          3rd floor
        </div>
        <div className="bg-blue-400 text-white w-1/8 h-10 rounded-xl flex justify-center items-center hover:bg-blue-300 cursor-pointer">
          4th floor
        </div>
        <div className="bg-blue-400 text-white w-1/8 h-10 rounded-xl flex justify-center items-center hover:bg-blue-300 cursor-pointer">
          5th floor
        </div>
        <div className="bg-blue-400 text-white w-1/8 h-10 rounded-xl flex justify-center items-center hover:bg-blue-300 cursor-pointer">
          6th floor
        </div>
      </div>
      <div className="flex justify-end gap-5 bottom-8 absolute right-1">
        <Button text={"Share"} />
        <div className="flex justify-end pr-4 py-2">
          <button className=" group px-4 py-1.5 bg-white outline  outline-blue-400  rounded-sm text-blue-500 cursor-pointer active:scale-95 transition duration-300 hover:bg-blue-700">
            <p className="relative h-6 overflow-hidden">
              <span className="block transition-transform duration-300 group-hover:-translate-y-full">
                Download
              </span>
              <span className="absolute w-full top-full left-1/2 -translate-x-1/2 block transition-transform duration-300 group-hover:-translate-y-full">
                Download
              </span>
            </p>
          </button>
        </div>
        <div className="flex justify-end pr-4 py-2">
          <button className=" group px-4 py-1.5 bg-white outline  outline-blue-400  rounded-sm text-blue-500 cursor-pointer active:scale-95 transition duration-300 hover:bg-blue-700">
            <p className="relative h-6 overflow-hidden">
              <span className="block transition-transform duration-300 group-hover:-translate-y-full">
                + Allocate
              </span>
              <span className="absolute w-full top-full left-1/2 -translate-x-1/2 block transition-transform duration-300 group-hover:-translate-y-full">
                + Allocate
              </span>
            </p>
          </button>
        </div>
      </div>
    </>
  );
};

export default HouseList;
