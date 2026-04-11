export default function Hero() {
  return (
    <div className="relative min-h-screen bg-gradient-to-br from-[#1e3c42] to-[#2c5364] text-white overflow-hidden">
      {/* Navbar */}
      <div className="flex justify-between items-center px-10 py-6">
        <h1 className="font-semibold tracking-wide">RENT MANAGER</h1>
        <button className="bg-blue-500 px-5 py-2 rounded-md hover:bg-blue-600 transition">
          Get Started
        </button>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-2 items-center px-10 mt-10">
        {/* LEFT */}
        <div className="space-y-6 max-w-xl">
          <h1 className="text-5xl font-bold leading-tight">
            Discover stays that match your style
          </h1>

          <p className="text-gray-300 text-lg">
            Easily book or rent rooms that suit your travel plans, lifestyle, or
            long-term needs.
          </p>

          <button className="bg-blue-500 px-6 py-3 rounded-lg hover:bg-blue-600 transition">
            Get Started
          </button>
        </div>

        {/* RIGHT */}
        <div className="relative h-[500px]">
          {/* Top Right Image */}
          <div className="absolute top-0 right-0 w-[300px] h-[250px] rounded-2xl overflow-hidden shadow-lg">
            <img
              src="/images/house1.jpg"
              alt=""
              className="w-full h-full object-cover"
            />
          </div>

          {/* Bottom Left Image */}
          <div className="absolute bottom-0 left-0 w-[400px] h-[250px] rounded-2xl overflow-hidden shadow-lg">
            <img
              src="/images/house2.jpg"
              alt=""
              className="w-full h-full object-cover"
            />
          </div>

          {/* Glass Shapes */}
          <div className="absolute top-[120px] left-[100px] w-[250px] h-[80px] bg-white/10 backdrop-blur-lg rounded-full"></div>

          <div className="absolute bottom-[80px] right-[50px] w-[200px] h-[60px] bg-white/10 backdrop-blur-lg rounded-full"></div>
        </div>
      </div>

      {/* Background Overlay Image (optional) */}
      <div className="absolute inset-0 bg-[url('/images/mountain.jpg')] bg-cover bg-center opacity-20"></div>
    </div>
  );
}
