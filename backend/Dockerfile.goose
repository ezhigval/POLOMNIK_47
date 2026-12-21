FROM golang:1.25.7-alpine AS builder

RUN go install github.com/pressly/goose/v3/cmd/goose@v3.27.1

FROM alpine:3.21
RUN apk add --no-cache ca-certificates
COPY --from=builder /go/bin/goose /usr/local/bin/goose

WORKDIR /migrations
ENTRYPOINT ["/usr/local/bin/goose"]
