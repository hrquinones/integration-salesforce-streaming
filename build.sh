#!/bin/bash

export APP_SOURCE_DIR="app"
export APP_DIST_DIR="dist"

docker build --rm --build-arg token=${NPM_TOKEN} -t integration-salesforce-streaming:latest .
