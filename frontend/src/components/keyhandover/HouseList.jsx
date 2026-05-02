import React from "react";
import Button from "../common/Button";
import DropDown from "../common/DropDown";
import { useState } from "react";

const HouseList = ({ text }) => {
  const [form, setForm] = useState({
    state: "",
    district: "",
    city: "",
    floor: "",
    houseNo: "",
    roomType: "",
  });

  return (
    <>
      <div className="  mx-auto p-6 bg-white rounded-md w-full max-w-310 shadow-sm mt-4">
        <div className="grid grid-cols-2 gap-4 mb-10 w-4/5">
          <DropDown
            label="State"
            options={[
              "Tamilnadu",
              "Karnataka",
              "Kerala",
              "Andhra Pradesh ",
              "Puducherry",
            ]}
            value={form.state}
            onChange={(val) => setForm({ ...form, state: val })}
          />
          <DropDown
            label="District"
            options={[
              "Tiruppur ",
              "Coimbatore",
              "Nilgiris ",
              "Trichy",
              "Karur",
              "Erode",
            ]}
            value={form.district}
            onChange={(val) => setForm({ ...form, district: val })}
          />
          <DropDown
            label="City"
            options={[
              "Mettupalayam",
              "Sirumugai",
              "mahadevpuram",
              "Teachers colony",
              "CTC",
              "Amman nagar",
            ]}
            value={form.city}
            onChange={(val) => setForm({ ...form, city: val })}
          />
          <DropDown
            label="Floor"
            options={[
              "Gound",
              "1st floor",
              "2nd floor",
              "3rd floor",
              "4th floor",
              "5th floor",
            ]}
            value={form.floor}
            onChange={(val) => setForm({ ...form, floor: val })}
          />
        </div>
      </div>

      {/* <div className="flex flex-wrap gap-4 justify-center  mx-auto p-6 bg-white rounded-md w-full max-w-310 shadow-sm mt-4">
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
      </div> */}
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
