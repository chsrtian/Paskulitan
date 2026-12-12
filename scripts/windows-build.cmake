# AGP supplies a long-path setting which older SDK Ninja versions cannot honor.
# Hash deep object names and bound concurrent compilers on the development PC.
set(CMAKE_OBJECT_PATH_MAX 245)
set_property(GLOBAL PROPERTY JOB_POOLS compilePool=2 linkPool=1)
set(CMAKE_JOB_POOL_COMPILE compilePool)
set(CMAKE_JOB_POOL_LINK linkPool)
