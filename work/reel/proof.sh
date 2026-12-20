set -e
g++-14 -mmacosx-version-min=13.0 -isysroot "/Library/Developer/CommandLineTools/SDKs/MacOSX13.1.sdk" -O3 -ffast-math -std=c++17 -fopenmp render.cpp -o render
./render "$@"
node inspect.cjs "$@"
